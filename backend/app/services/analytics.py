import pandas as pd
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
from app.models.core import Event, Customer

def get_commerce_dataframe(db: Session) -> pd.DataFrame:
    """Fetches and joins events with customer dimensions into a clean DataFrame."""
    query = (
        db.query(
            Event.id.label("event_id"),
            Event.customer_id,
            Event.event_type,
            Event.amount,
            Event.timestamp,
            Event.event_metadata,
            Customer.device,
            Customer.segment,
            Customer.location,
        )
        .join(Customer, Event.customer_id == Customer.id)
    )
    
    df = pd.read_sql(query.statement, db.bind)
    
    # Extract metadata fields safely
    df["payment_method"] = df["event_metadata"].apply(
        lambda x: x.get("payment_method") if isinstance(x, dict) else None
    )
    df["error_code"] = df["event_metadata"].apply(
        lambda x: x.get("error_code") if isinstance(x, dict) else None
    )
    return df

def calculate_overview_metrics(db: Session):
    """Calculates top-level KPI metrics for the Command Center dashboard."""
    df = get_commerce_dataframe(db)
    if df.empty:
        return {}

    total_visitors = df["customer_id"].nunique()
    total_checkouts = df[df["event_type"] == "checkout_started"]["customer_id"].nunique()
    successful_payments = df[df["event_type"] == "payment_success"]
    failed_payments = df[df["event_type"] == "payment_failed"]

    total_revenue = float(successful_payments["amount"].sum() or 0.0)
    failed_revenue = float(failed_payments["amount"].sum() or 0.0)
    
    conversion_rate = (len(successful_payments) / total_visitors * 100) if total_visitors > 0 else 0
    payment_success_rate = (
        (len(successful_payments) / (len(successful_payments) + len(failed_payments)) * 100)
        if (len(successful_payments) + len(failed_payments)) > 0
        else 0
    )

    return {
        "total_visitors": total_visitors,
        "total_revenue": round(total_revenue, 2),
        "revenue_at_risk": round(failed_revenue, 2),
        "overall_conversion_rate": round(conversion_rate, 2),
        "payment_success_rate": round(payment_success_rate, 2),
        "total_transactions": len(successful_payments) + len(failed_payments),
    }

def detect_conversion_anomalies(db: Session):
    """
    Deterministic anomaly detector.
    Compares the last 7 days against the previous baseline period across:
    (Device x Payment Method) slices.
    """
    df = get_commerce_dataframe(db)
    if df.empty:
        return []

    # Ensure timezone-aware comparison
    df["timestamp"] = pd.to_datetime(df["timestamp"], utc=True)
    now = datetime.now(timezone.utc)
    recent_cutoff = now - timedelta(days=7)

    # Filter payment attempts
    payment_df = df[df["event_type"].isin(["payment_success", "payment_failed"])].copy()
    payment_df["is_recent"] = payment_df["timestamp"] >= recent_cutoff
    payment_df["is_success"] = payment_df["event_type"] == "payment_success"

    # Group by (Device, Payment Method, Timeframe)
    breakdown = (
        payment_df.groupby(["device", "payment_method", "is_recent"])["is_success"]
        .agg(total_attempts="count", success_rate="mean")
        .reset_index()
    )

    anomalies = []
    
    for (device, method), group in breakdown.groupby(["device", "payment_method"]):
        recent_row = group[group["is_recent"] == True]
        baseline_row = group[group["is_recent"] == False]

        if not recent_row.empty and not baseline_row.empty:
            recent_sr = recent_row["success_rate"].values[0]
            baseline_sr = baseline_row["success_rate"].values[0]
            attempts = recent_row["total_attempts"].values[0]

            # Trigger anomaly if success rate dropped by > 25% relative
            if baseline_sr > 0 and (baseline_sr - recent_sr) / baseline_sr > 0.25 and attempts >= 10:
                recent_failures = payment_df[
                    (payment_df["device"] == device) &
                    (payment_df["payment_method"] == method) &
                    (payment_df["is_recent"] == True) &
                    (payment_df["event_type"] == "payment_failed")
                ]
                revenue_at_risk = float(recent_failures["amount"].sum())
                top_error = recent_failures["error_code"].mode()[0] if not recent_failures.empty else "unknown"

                anomalies.append({
                    "device": device,
                    "payment_method": method,
                    "baseline_success_rate": round(baseline_sr * 100, 1),
                    "recent_success_rate": round(recent_sr * 100, 1),
                    "relative_drop": round(((baseline_sr - recent_sr) / baseline_sr) * 100, 1),
                    "recent_attempts": int(attempts),
                    "revenue_at_risk": round(revenue_at_risk, 2),
                    "primary_error": top_error,
                })

    return anomalies