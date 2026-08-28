import datetime
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from models import Complaint
from seed_data import CHENNAI_HOTSPOT_HUBS

router = APIRouter(prefix="/api/hotspots", tags=["Hotspots"])

@router.get("")
def get_hotspots(
    db: Session = Depends(get_db),
    date_range: Optional[str] = Query("30d", description="24h, 7d, 30d, all"),
    fraud_type: Optional[str] = None,
    risk_level: Optional[str] = None,
    status: Optional[str] = None
):
    query = db.query(Complaint).filter(
        Complaint.actual_withdrawal_lat.isnot(None),
        Complaint.actual_withdrawal_lng.isnot(None)
    )

    now = datetime.datetime.utcnow()
    if date_range == "24h":
        cutoff = now - datetime.timedelta(hours=24)
        query = query.filter(Complaint.complaint_time >= cutoff)
    elif date_range == "7d":
        cutoff = now - datetime.timedelta(days=7)
        query = query.filter(Complaint.complaint_time >= cutoff)
    elif date_range == "30d":
        cutoff = now - datetime.timedelta(days=30)
        query = query.filter(Complaint.complaint_time >= cutoff)

    if fraud_type and fraud_type != "ALL":
        query = query.filter(Complaint.fraud_type == fraud_type)
    if risk_level and risk_level != "ALL":
        query = query.filter(Complaint.risk_level == risk_level)
    if status and status != "ALL":
        query = query.filter(Complaint.status == status)

    records = query.all()

    # Build raw incident points for heatmap
    heat_points = []
    zone_aggregates: Dict[str, Dict[str, Any]] = {}

    for r in records:
        # Intensity based on amount and risk level
        intensity = 0.5
        if r.risk_level == "HIGH":
            intensity += 0.35
        if r.amount > 200000:
            intensity += 0.15
        intensity = min(1.0, intensity)

        point_data = {
            "id": r.id,
            "lat": r.actual_withdrawal_lat,
            "lng": r.actual_withdrawal_lng,
            "intensity": round(intensity, 2),
            "amount": r.amount,
            "fraud_type": r.fraud_type,
            "risk_level": r.risk_level,
            "location_name": r.actual_withdrawal_location_name or "Chennai Cyber Corridor",
            "atm_name": r.actual_withdrawal_atm or "Bank ATM",
            "complaint_time": (r.complaint_time.replace(tzinfo=datetime.timezone.utc).isoformat() if r.complaint_time and r.complaint_time.tzinfo is None else (r.complaint_time.astimezone(datetime.timezone.utc).isoformat() if r.complaint_time else None))
        }
        heat_points.append(point_data)

        # Aggregate by zone name for cluster polygons/summaries
        zone_key = r.actual_withdrawal_location_name or "General Zone"
        if zone_key not in zone_aggregates:
            zone_aggregates[zone_key] = {
                "name": zone_key,
                "lat": r.actual_withdrawal_lat,
                "lng": r.actual_withdrawal_lng,
                "total_cases": 0,
                "total_amount": 0.0,
                "high_risk_count": 0,
                "fraud_types": {}
            }
        
        za = zone_aggregates[zone_key]
        za["total_cases"] += 1
        za["total_amount"] += r.amount
        if r.risk_level == "HIGH":
            za["high_risk_count"] += 1
        za["fraud_types"][r.fraud_type] = za["fraud_types"].get(r.fraud_type, 0) + 1

    # Format zone summaries
    zones_list = []
    for k, v in zone_aggregates.items():
        top_fraud = max(v["fraud_types"].items(), key=lambda item: item[1])[0] if v["fraud_types"] else "General Fraud"
        risk_lvl = "HIGH" if (v["high_risk_count"] / max(1, v["total_cases"])) > 0.4 else "MEDIUM"
        zones_list.append({
            "name": v["name"],
            "lat": v["lat"],
            "lng": v["lng"],
            "total_cases": v["total_cases"],
            "total_amount": v["total_amount"],
            "risk_level": risk_lvl,
            "top_fraud_type": top_fraud,
            "radius_meters": 750 if risk_lvl == "HIGH" else 600
        })

    return {
        "total_points": len(heat_points),
        "heat_points": heat_points,
        "zones": zones_list,
        "base_hubs": CHENNAI_HOTSPOT_HUBS
    }
