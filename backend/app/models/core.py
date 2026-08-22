from sqlalchemy import Column, String, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime, timezone

Base = declarative_base()

class Customer(Base):
    __tablename__ = "customers"
    
    id = Column(String, primary_key=True, index=True)
    segment = Column(String)  # e.g., "new", "returning"
    device = Column(String)   # e.g., "mobile", "desktop"
    location = Column(String) # e.g., "tier_1_city", "tier_2_city"
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    events = relationship("Event", back_populates="customer")

class Event(Base):
    __tablename__ = "events"
    
    id = Column(String, primary_key=True, index=True)
    customer_id = Column(String, ForeignKey("customers.id"))
    event_type = Column(String, index=True) # "page_view", "add_to_cart", "checkout_started", "payment_failed", "payment_success"
    amount = Column(Float, nullable=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    event_metadata = Column(JSON, nullable=True) # e.g., {"payment_method": "UPI", "error_code": "insufficient_funds"}
    
    customer = relationship("Customer", back_populates="events")