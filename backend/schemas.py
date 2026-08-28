import datetime
from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field, field_serializer

def to_utc_iso(dt: Optional[datetime.datetime]) -> Optional[str]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=datetime.timezone.utc).isoformat()
    return dt.astimezone(datetime.timezone.utc).isoformat()

# --- Complaint Schemas ---
class ComplaintBase(BaseModel):
    victim_name: Optional[str] = "Anonymous Victim"
    victim_phone: Optional[str] = "+91 98401 XXXXX"
    victim_lat: float = Field(..., description="Latitude of victim")
    victim_lng: float = Field(..., description="Longitude of victim")
    victim_location_name: Optional[str] = "Chennai, TN"
    mule_account_id: str = Field(..., description="Destination mule account number/ID")
    mule_bank_name: Optional[str] = "State Bank of India"
    amount: float = Field(..., gt=0, description="Defrauded amount in INR")
    fraud_type: str = Field(..., description="Category of cyber fraud")
    complaint_time: Optional[datetime.datetime] = None

class ComplaintCreate(ComplaintBase):
    pass

class ComplaintResponse(ComplaintBase):
    id: str
    complaint_time: datetime.datetime
    status: str
    risk_level: str
    risk_score: float
    actual_withdrawal_lat: Optional[float] = None
    actual_withdrawal_lng: Optional[float] = None
    actual_withdrawal_time: Optional[datetime.datetime] = None
    actual_withdrawal_location_name: Optional[str] = None
    actual_withdrawal_atm: Optional[str] = None

    class Config:
        from_attributes = True

    @field_serializer('complaint_time', 'actual_withdrawal_time')
    def serialize_dt(self, dt: Optional[datetime.datetime], _info):
        return to_utc_iso(dt)

class ComplaintPaginatedResponse(BaseModel):
    items: List[ComplaintResponse]
    total: int
    page: int
    limit: int
    total_pages: int

# --- Prediction Schemas ---
class PredictedZone(BaseModel):
    rank: int
    zone_name: str
    lat: float
    lng: float
    confidence_score: float # 0 to 100
    dist_km: float # Distance in km from victim origin
    estimated_window: str # e.g. "Estimated: 17:00 - 18:30 IST (1.0h - 2.5h window)"
    radius_meters: int
    nearest_atms: List[str]
    police_jurisdiction: str
    recommended_action: str

class ExplainabilityFactor(BaseModel):
    title: str
    impact: str # "HIGH", "MEDIUM", "LOW"
    description: str
    score_contribution: float # e.g. +35%

class PredictionResponse(BaseModel):
    complaint_id: str
    prediction_timestamp: datetime.datetime
    overall_risk_score: float
    overall_risk_level: str # "HIGH", "MEDIUM", "LOW"
    predicted_zones: List[PredictedZone]
    explainability: List[ExplainabilityFactor]
    summary_text: str
    time_decay_factor: float
    mule_repeat_flag: bool

    @field_serializer('prediction_timestamp')
    def serialize_dt(self, dt: Optional[datetime.datetime], _info):
        return to_utc_iso(dt)

# --- Alert Schemas ---
class AlertResponse(BaseModel):
    id: int
    complaint_id: str
    timestamp: datetime.datetime
    title: str
    risk_level: str
    status: str
    details: Optional[str] = None
    predicted_zone: Optional[str] = None
    amount: Optional[float] = None
    fraud_type: Optional[str] = None

    class Config:
        from_attributes = True

    @field_serializer('timestamp')
    def serialize_dt(self, dt: Optional[datetime.datetime], _info):
        return to_utc_iso(dt)

class AlertActionRequest(BaseModel):
    action: str # e.g. "SIMULATE_FREEZE_REQUEST", "DISPATCH_PATROL", "MARK_INVESTIGATING", "RESOLVE"
    notes: Optional[str] = None

# --- Hotspot Schemas ---
class HotspotPoint(BaseModel):
    id: str
    name: str
    lat: float
    lng: float
    intensity: float # 0.0 to 1.0 (for heatmap weight)
    risk_level: str
    total_withdrawals: int
    total_amount: float
    top_fraud_type: str
    last_activity: datetime.datetime

    @field_serializer('last_activity')
    def serialize_dt(self, dt: Optional[datetime.datetime], _info):
        return to_utc_iso(dt)

# --- Dashboard Schemas ---
class DashboardSummary(BaseModel):
    total_complaints: int
    high_risk_cases: int
    potential_hotspots: int
    active_alerts: int
    total_amount_defrauded: float
    simulated_freeze_requests: int
    avg_response_time_min: float

class TrendPoint(BaseModel):
    time_label: str
    complaints: int
    high_risk: int
    amount_lakhs: float

class FraudTypeBreakdown(BaseModel):
    fraud_type: str
    count: int
    percentage: float
    total_amount: float
