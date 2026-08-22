import sys
import os
import random
import uuid
from datetime import datetime, timedelta, timezone

# Ensure Python can find our 'app' module
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal, engine
from app.models.core import Base, Customer, Event

def generate_data():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    print("Clearing old data (if any)...")
    db.query(Event).delete()
    db.query(Customer).delete()
    db.commit()

    NUM_CUSTOMERS = 5000  # Will generate ~15,000 to 20,000 events
    
    segments = ["new", "returning", "high_value"]
    devices = ["mobile", "desktop", "tablet"]
    locations = ["tier_1", "tier_2", "tier_3"]
    payment_methods = ["UPI", "Credit Card", "Net Banking", "Wallet"]
    
    now = datetime.now(timezone.utc)
    start_date = now - timedelta(days=30)
    
    customers_to_insert = []
    events_to_insert = []

    print(f"Generating {NUM_CUSTOMERS} customers and commerce events...")
    
    for i in range(NUM_CUSTOMERS):
        c_id = f"cust_{uuid.uuid4().hex[:8]}"
        device = random.choices(devices, weights=[0.6, 0.3, 0.1])[0]
        segment = random.choices(segments, weights=[0.5, 0.3, 0.2])[0]
        
        customer = Customer(
            id=c_id,
            segment=segment,
            device=device,
            location=random.choice(locations),
            created_at=start_date + timedelta(days=random.randint(0, 30))
        )
        customers_to_insert.append(customer)

        # Simulate user journey
        event_time = customer.created_at
        
        # 1. Page View (100% of customers)
        events_to_insert.append(Event(
            id=f"evt_{uuid.uuid4().hex[:12]}",
            customer_id=c_id,
            event_type="page_view",
            timestamp=event_time,
            event_metadata={"page": "home"}
        ))

        # 2. Add to Cart (60% drop-off)
        if random.random() < 0.6:
            event_time += timedelta(minutes=random.randint(1, 10))
            cart_amount = round(random.uniform(500.0, 5000.0), 2)
            events_to_insert.append(Event(
                id=f"evt_{uuid.uuid4().hex[:12]}",
                customer_id=c_id,
                event_type="add_to_cart",
                amount=cart_amount,
                timestamp=event_time,
                event_metadata={"product_category": "electronics"}
            ))

            # 3. Checkout Started (30% drop-off from cart)
            if random.random() < 0.7:
                event_time += timedelta(minutes=random.randint(1, 5))
                pay_method = random.choice(payment_methods)
                events_to_insert.append(Event(
                    id=f"evt_{uuid.uuid4().hex[:12]}",
                    customer_id=c_id,
                    event_type="checkout_started",
                    amount=cart_amount,
                    timestamp=event_time,
                    event_metadata={"payment_method": pay_method}
                ))

                # 4. Payment Success or Failure
                event_time += timedelta(seconds=random.randint(10, 60))
                
                # --- THE HIDDEN ANOMALY ---
                # If it's a mobile user using UPI in the last 7 days, they experience an 80% failure rate
                # Normal failure rate is only 15%
                is_recent = (now - event_time).days <= 7
                is_affected_cohort = (device == "mobile" and pay_method == "UPI")
                
                if is_recent and is_affected_cohort:
                    failure_probability = 0.80  # The Revenue Leak!
                else:
                    failure_probability = 0.15  # Normal friction
                
                if random.random() < failure_probability:
                    events_to_insert.append(Event(
                        id=f"evt_{uuid.uuid4().hex[:12]}",
                        customer_id=c_id,
                        event_type="payment_failed",
                        amount=cart_amount,
                        timestamp=event_time,
                        event_metadata={
                            "payment_method": pay_method, 
                            "error_code": "bank_timeout" if is_affected_cohort else "insufficient_funds"
                        }
                    ))
                else:
                    events_to_insert.append(Event(
                        id=f"evt_{uuid.uuid4().hex[:12]}",
                        customer_id=c_id,
                        event_type="payment_success",
                        amount=cart_amount,
                        timestamp=event_time,
                        event_metadata={"payment_method": pay_method, "transaction_id": f"txn_{uuid.uuid4().hex[:8]}"}
                    ))

    # Bulk insert for speed
    print("Writing to PostgreSQL database...")
    db.bulk_save_objects(customers_to_insert)
    db.bulk_save_objects(events_to_insert)
    db.commit()
    db.close()
    
    print(f"Success! Inserted {len(customers_to_insert)} customers and {len(events_to_insert)} events.")
    print("The simulated commerce environment is now live.")

if __name__ == "__main__":
    generate_data()