import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from database import get_db
from models import Alert, Complaint, MuleAccount
from schemas import AlertResponse, AlertActionRequest

router = APIRouter(prefix="/api/alerts", tags=["Alerts"])

@router.get("/count")
def get_alerts_count(
    db: Session = Depends(get_db),
    status: Optional[str] = "UNREAD"
):
    query = db.query(Alert)
    if status and status != "ALL":
        query = query.filter(Alert.status == status)
    count = query.count()
    return {"status": status, "count": count}

@router.get("", response_model=List[AlertResponse])
def get_alerts(
    db: Session = Depends(get_db),
    status: Optional[str] = None,
    risk_level: Optional[str] = None,
    limit: int = Query(50, le=200)
):
    query = db.query(Alert)
    if status and status != "ALL":
        query = query.filter(Alert.status == status)
    if risk_level and risk_level != "ALL":
        query = query.filter(Alert.risk_level == risk_level)

    alerts = query.order_by(desc(Alert.timestamp)).limit(limit).all()

    # Attach amount & fraud_type from complaint for rich UI display
    results = []
    for a in alerts:
        comp = a.complaint
        results.append({
            "id": a.id,
            "complaint_id": a.complaint_id,
            "timestamp": a.timestamp,
            "title": a.title,
            "risk_level": a.risk_level,
            "status": a.status,
            "details": a.details,
            "predicted_zone": a.predicted_zone,
            "amount": comp.amount if comp else None,
            "fraud_type": comp.fraud_type if comp else None
        })
    return results

@router.post("/{alert_id}/action")
def execute_alert_action(
    alert_id: int,
    action_req: AlertActionRequest,
    db: Session = Depends(get_db)
):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    complaint = alert.complaint
    action = action_req.action.upper()
    now_str = datetime.datetime.utcnow().strftime("%H:%M:%S")

    if action == "SIMULATE_FREEZE_REQUEST":
        alert.status = "ADVISORY_SENT"
        if complaint:
            complaint.status = "ADVISORY_ISSUED"
            # Update mule account simulated status
            mule = db.query(MuleAccount).filter(MuleAccount.account_id == complaint.mule_account_id).first()
            if mule:
                mule.is_frozen_simulated = True
        msg = f"Simulated 1930 / NPCI Freeze Request transmitted for Mule Account {complaint.mule_account_id if complaint else ''} at {now_str} UTC."
    
    elif action == "DISPATCH_PATROL":
        alert.status = "ADVISORY_SENT"
        if complaint:
            complaint.status = "PATROL_DISPATCHED"
        msg = f"PCR Patrol Advisory transmitted to Cyber Quick Response Team for zone {alert.predicted_zone or 'Hotspot'} at {now_str}."

    elif action == "MARK_INVESTIGATING":
        alert.status = "INVESTIGATING"
        if complaint:
            complaint.status = "INVESTIGATING"
        msg = f"Case assigned to Cyber Crime Duty Officer for in-depth tracing."

    elif action == "RESOLVE":
        alert.status = "RESOLVED"
        if complaint:
            complaint.status = "RESOLVED"
        msg = f"Alert marked resolved."

    else:
        alert.status = action
        msg = f"Action {action} logged successfully."

    db.commit()

    return {
        "success": True,
        "alert_id": alert_id,
        "new_status": alert.status,
        "complaint_id": alert.complaint_id,
        "message": msg
    }
