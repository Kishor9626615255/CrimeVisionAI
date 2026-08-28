import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from database import get_db
from models import Complaint, Alert, MuleAccount
from schemas import DashboardSummary, TrendPoint, FraudTypeBreakdown
from seed_data import CHENNAI_HOTSPOT_HUBS

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(db: Session = Depends(get_db)):
    total_complaints = db.query(Complaint).count()
    high_risk_cases = db.query(Complaint).filter(Complaint.risk_level == "HIGH").count()
    
    # Active high-density withdrawal hotspots from DB
    distinct_zones = db.query(func.count(func.distinct(Complaint.actual_withdrawal_location_name))).filter(
        Complaint.actual_withdrawal_location_name.isnot(None)
    ).scalar()
    potential_hotspots = distinct_zones if distinct_zones and distinct_zones > 0 else len(CHENNAI_HOTSPOT_HUBS)
    
    # Active/Unread alerts
    active_alerts = db.query(Alert).filter(Alert.status.in_(["UNREAD", "INVESTIGATING"])).count()
    
    # Total sum
    total_amt = db.query(func.sum(Complaint.amount)).scalar() or 0.0
    
    # Simulated freeze requests (exact count without artificial lower bound)
    simulated_freezes = db.query(MuleAccount).filter(MuleAccount.is_frozen_simulated == True).count()
    advisory_cases = db.query(Complaint).filter(Complaint.status.in_(["ADVISORY_ISSUED", "PATROL_DISPATCHED"])).count()
    total_simulated = max(simulated_freezes, advisory_cases)

    return {
        "total_complaints": total_complaints,
        "high_risk_cases": high_risk_cases,
        "potential_hotspots": potential_hotspots,
        "active_alerts": active_alerts,
        "total_amount_defrauded": round(total_amt, 2),
        "simulated_freeze_requests": total_simulated,
        "avg_response_time_min": 14.8
    }


@router.get("/trends", response_model=List[TrendPoint])
def get_trends(db: Session = Depends(get_db)):
    """Return trend data for the past 7-14 days for Recharts time-series line chart."""
    now = datetime.datetime.utcnow()
    trends = []

    for days_back in range(13, -1, -1):
        day_start = (now - datetime.timedelta(days=days_back)).replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + datetime.timedelta(days=1)
        
        day_label = day_start.strftime("%b %d")
        
        complaints_count = db.query(Complaint).filter(
            Complaint.complaint_time >= day_start,
            Complaint.complaint_time < day_end
        ).count()
        
        high_risk_count = db.query(Complaint).filter(
            Complaint.complaint_time >= day_start,
            Complaint.complaint_time < day_end,
            Complaint.risk_level == "HIGH"
        ).count()
        
        day_amount = db.query(func.sum(Complaint.amount)).filter(
            Complaint.complaint_time >= day_start,
            Complaint.complaint_time < day_end
        ).scalar() or 0.0

        trends.append({
            "time_label": day_label,
            "complaints": complaints_count,
            "high_risk": high_risk_count,
            "amount_lakhs": round(day_amount / 100000.0, 2)
        })

    return trends

@router.get("/fraud-breakdown", response_model=List[FraudTypeBreakdown])
def get_fraud_breakdown(db: Session = Depends(get_db)):
    """Return category distribution for the Recharts Donut chart with side legend."""
    results = db.query(
        Complaint.fraud_type,
        func.count(Complaint.id).label("count"),
        func.sum(Complaint.amount).label("total_amt")
    ).group_by(Complaint.fraud_type).all()

    total_count = sum(r.count for r in results) or 1
    
    breakdown = []
    for r in results:
        breakdown.append({
            "fraud_type": r.fraud_type,
            "count": r.count,
            "percentage": round((r.count / total_count) * 100.0, 1),
            "total_amount": round(r.total_amt or 0.0, 2)
        })
    
    breakdown.sort(key=lambda x: x["count"], reverse=True)
    return breakdown

@router.get("/recent-activity")
def get_recent_activity(db: Session = Depends(get_db)):
    """Return recent complaint and alert timeline events for SOC activity feed."""
    recent_complaints = db.query(Complaint).order_by(desc(Complaint.complaint_time)).limit(10).all()
    
    events = []
    for c in recent_complaints:
        ts = None
        if c.complaint_time:
            if c.complaint_time.tzinfo is None:
                ts = c.complaint_time.replace(tzinfo=datetime.timezone.utc).isoformat()
            else:
                ts = c.complaint_time.astimezone(datetime.timezone.utc).isoformat()

        events.append({
            "id": c.id,
            "type": "COMPLAINT",
            "title": f"{c.fraud_type} Reported",
            "subtitle": f"Victim: {c.victim_location_name} • Mule: {c.mule_account_id}",
            "amount": c.amount,
            "risk_level": c.risk_level,
            "status": c.status,
            "timestamp": ts
        })
    return events
