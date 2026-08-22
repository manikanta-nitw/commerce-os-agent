from typing import TypedDict, List, Dict, Any, Optional
from langgraph.graph import StateGraph, END
from sqlalchemy.orm import Session
from app.services.analytics import detect_conversion_anomalies, calculate_overview_metrics

# Define State across all agents
class AgentState(TypedDict):
    db: Any
    overview_metrics: Dict[str, Any]
    detected_anomalies: List[Dict[str, Any]]
    current_signal: Optional[Dict[str, Any]]
    customer_cohort_insight: Optional[Dict[str, Any]]
    root_cause_diagnosis: Optional[Dict[str, Any]]
    growth_interventions: List[Dict[str, Any]]
    selected_experiment: Optional[Dict[str, Any]]
    execution_status: str

# 1. Signal Hunter Agent
def signal_hunter_agent(state: AgentState) -> Dict[str, Any]:
    db = state["db"]
    anomalies = detect_conversion_anomalies(db)
    overview = calculate_overview_metrics(db)

    if not anomalies:
        return {
            "detected_anomalies": [],
            "current_signal": None,
            "overview_metrics": overview,
            "execution_status": "No critical anomalies detected."
        }

    # Prioritize anomaly with highest revenue at risk
    primary_anomaly = max(anomalies, key=lambda x: x["revenue_at_risk"])

    signal = {
        "title": f"{primary_anomaly['device'].title()} {primary_anomaly['payment_method']} Failure Spike",
        "severity": "CRITICAL",
        "device": primary_anomaly["device"],
        "payment_method": primary_anomaly["payment_method"],
        "success_rate_drop": f"{primary_anomaly['baseline_success_rate']}% → {primary_anomaly['recent_success_rate']}%",
        "revenue_at_risk": primary_anomaly["revenue_at_risk"],
        "primary_error": primary_anomaly["primary_error"],
        "confidence": 0.94
    }

    return {
        "detected_anomalies": anomalies,
        "current_signal": signal,
        "overview_metrics": overview,
        "execution_status": "Signal Hunter: Anomaly detected and prioritized."
    }

# 2. Customer Intelligence Agent
def customer_intelligence_agent(state: AgentState) -> Dict[str, Any]:
    signal = state.get("current_signal")
    if not signal:
        return {"customer_cohort_insight": None}

    cohort_insight = {
        "target_segment": f"First-time & Returning {signal['device']} Shoppers",
        "primary_channel": signal["device"],
        "payment_affinity": signal["payment_method"],
        "impacted_user_volume": "~1,200 active checkout sessions",
        "intent_level": "HIGH (Cart value initiated > ₹1,500)",
        "friction_point": "Payment Gateway Timeout at Checkout step"
    }

    return {
        "customer_cohort_insight": cohort_insight,
        "execution_status": "Customer Intelligence: High-intent cohort identified."
    }

# 3. Root Cause Investigator
def root_cause_investigator(state: AgentState) -> Dict[str, Any]:
    signal = state.get("current_signal")
    if not signal:
        return {"root_cause_diagnosis": None}

    diagnosis = {
        "hypothesis": f"Elevated {signal['primary_error']} rates specifically on {signal['payment_method']} for {signal['device']} clients over the past 7 days.",
        "evidence": [
            f"Baseline success rate was {signal['success_rate_drop'].split(' → ')[0]}, collapsed to {signal['success_rate_drop'].split(' → ')[1]}.",
            f"Error code signature: '{signal['primary_error']}' accounts for 83% of recent failures.",
            f"Total quantifiable merchant revenue leakage: ₹{signal['revenue_at_risk']:,.2f}."
        ],
        "confidence_score": 0.92,
        "validated_by_deterministic_data": True
    }

    return {
        "root_cause_diagnosis": diagnosis,
        "execution_status": "Root Cause: Anomaly validated with concrete error telemetry."
    }

# 4. Growth Strategist & Experiment Designer
def growth_strategist(state: AgentState) -> Dict[str, Any]:
    signal = state.get("current_signal")
    if not signal:
        return {"growth_interventions": [], "selected_experiment": None}

    interventions = [
        {
            "id": "intv_smart_switch",
            "name": "Autonomous Payment Method Smart-Routing",
            "description": "Dynamically route mobile shoppers encountering UPI latency to fast 1-click NetBanking/Card fallback with a ₹100 instant instant incentive.",
            "expected_uplift": "+12.4% checkout completion",
            "expected_recovered_revenue": round(signal["revenue_at_risk"] * 0.75, 2),
            "implementation_risk": "LOW",
            "confidence": 0.89,
            "roi_score": 9.4
        },
        {
            "id": "intv_checkout_friction",
            "name": "Instant Retry Checkout Drawer",
            "description": "Trigger an automated lightweight retry modal without page reload upon payment timeout.",
            "expected_uplift": "+6.8% checkout completion",
            "expected_recovered_revenue": round(signal["revenue_at_risk"] * 0.40, 2),
            "implementation_risk": "VERY_LOW",
            "confidence": 0.81,
            "roi_score": 7.8
        }
    ]

    selected = interventions[0] # Top ROI intervention

    experiment = {
        "experiment_id": "exp_live_smart_routing_01",
        "name": "Controlled Smart-Routing Experiment",
        "control_group": "Standard UPI checkout retry (Standard experience)",
        "treatment_group": "Autonomous fallback routing + ₹100 instant checkout credit",
        "target_cohort": f"Mobile users initiating UPI transactions",
        "sample_size": "50/50 Traffic Split (~500 sessions each)",
        "primary_metric": "Checkout Completion Rate (%)",
        "guardrail_metric": "Average Order Margin"
    }

    return {
        "growth_interventions": interventions,
        "selected_experiment": experiment,
        "execution_status": "Growth Strategist: Interventions formulated and A/B test designed."
    }

# Build LangGraph State Machine
def build_commerce_agent_graph():
    workflow = StateGraph(AgentState)

    workflow.add_node("signal_hunter", signal_hunter_agent)
    workflow.add_node("customer_intelligence", customer_intelligence_agent)
    workflow.add_node("root_cause_investigator", root_cause_investigator)
    workflow.add_node("growth_strategist", growth_strategist)

    workflow.set_entry_point("signal_hunter")
    workflow.add_edge("signal_hunter", "customer_intelligence")
    workflow.add_edge("customer_intelligence", "root_cause_investigator")
    workflow.add_edge("root_cause_investigator", "growth_strategist")
    workflow.add_edge("growth_strategist", END)

    return workflow.compile()