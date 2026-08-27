import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(String(50), primary_key=True, index=True) # e.g. 'CC-2024-8192'
    complaint_time = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    victim_name = Column(String(100), nullable=True)
    victim_phone = Column(String(20), nullable=True)
    victim_lat = Column(Float, nullable=False)
    victim_lng = Column(Float, nullable=False)
    victim_location_name = Column(String(150), nullable=True)
    
    mule_account_id = Column(String(50), index=True, nullable=False) # e.g. 'MULE-SBIN-9941'
    mule_bank_name = Column(String(100), nullable=True)
    amount = Column(Float, nullable=False)
    fraud_type = Column(String(100), nullable=False, index=True) # e.g. 'Part-Time Job Scam', 'Digital Arrest'
    
    status = Column(String(50), default="NEW", index=True) # 'NEW', 'INVESTIGATING', 'PATROL_DISPATCHED', 'ADVISORY_ISSUED', 'RESOLVED'
    risk_level = Column(String(20), default="MEDIUM", index=True) # 'HIGH', 'MEDIUM', 'LOW'
    risk_score = Column(Float, default=0.0) # 0 to 100
    
    # Ground truth (populated for resolved/historical demo cases)
    actual_withdrawal_lat = Column(Float, nullable=True)
    actual_withdrawal_lng = Column(Float, nullable=True)
    actual_withdrawal_time = Column(DateTime, nullable=True)
    actual_withdrawal_location_name = Column(String(150), nullable=True)
    actual_withdrawal_atm = Column(String(150), nullable=True)

    # Relationships
    predictions = relationship("PredictionRecord", back_populates="complaint", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="complaint", cascade="all, delete-orphan")

class MuleAccount(Base):
    __tablename__ = "mule_accounts"

    account_id = Column(String(50), primary_key=True, index=True)
    account_holder = Column(String(100), nullable=True)
    bank_name = Column(String(100), nullable=True)
    ifsc_code = Column(String(20), nullable=True)
    total_cases_linked = Column(Integer, default=1)
    risk_score = Column(Float, default=50.0)
    is_frozen_simulated = Column(Boolean, default=False)
    last_active_time = Column(DateTime, default=datetime.datetime.utcnow)
    notes = Column(Text, nullable=True)

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, autoincrement=True)
    complaint_id = Column(String(50), ForeignKey("complaints.id"), nullable=False, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    title = Column(String(200), nullable=False)
    risk_level = Column(String(20), default="HIGH") # 'HIGH', 'CRITICAL', 'MEDIUM'
    status = Column(String(50), default="UNREAD") # 'UNREAD', 'INVESTIGATING', 'ADVISORY_SENT', 'RESOLVED'
    details = Column(Text, nullable=True)
    predicted_zone = Column(String(100), nullable=True)

    complaint = relationship("Complaint", back_populates="alerts")

class PredictionRecord(Base):
    __tablename__ = "prediction_records"

    id = Column(Integer, primary_key=True, autoincrement=True)
    complaint_id = Column(String(50), ForeignKey("complaints.id"), nullable=False, index=True)
    prediction_timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    risk_score = Column(Float, nullable=False)
    risk_level = Column(String(20), nullable=False)
    explainability_json = Column(Text, nullable=False) # JSON string of top contributing factors
    predicted_zones_json = Column(Text, nullable=False) # JSON string of top-5 zones
    summary_text = Column(Text, nullable=True)
    time_decay_factor = Column(Float, default=0.85)
    mule_repeat_flag = Column(Boolean, default=False)

    complaint = relationship("Complaint", back_populates="predictions")

