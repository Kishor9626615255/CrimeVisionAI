import datetime
import random
import math
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_
from database import get_db
from models import Complaint, Alert, MuleAccount
from schemas import ComplaintCreate, ComplaintResponse, ComplaintPaginatedResponse

router = APIRouter(prefix="/api/complaints", tags=["Complaints"])

@router.get("", response_model=ComplaintPaginatedResponse)
def get_complaints(
    db: Session = Depends(get_db),
    status: Optional[str] = None,
    risk_level: Optional[str] = None,
    fraud_type: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = Query(100, le=500),
    offset: int = 0
):
    query = db.query(Complaint)
    if status and status != "ALL":
        query = query.filter(Complaint.status == status)
    if risk_level and risk_level != "ALL":
        query = query.filter(Complaint.risk_level == risk_level)
    if fraud_type and fraud_type != "ALL":
        query = query.filter(Complaint.fraud_type == fraud_type)
    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            or_(
                Complaint.id.ilike(search_fmt),
                Complaint.victim_name.ilike(search_fmt),
                Complaint.mule_account_id.ilike(search_fmt),
                Complaint.victim_location_name.ilike(search_fmt),
                Complaint.fraud_type.ilike(search_fmt)
            )
        )
    total = query.count()
    complaints = query.order_by(desc(Complaint.complaint_time)).offset(offset).limit(limit).all()
    page = (offset // limit) + 1 if limit > 0 else 1
    total_pages = math.ceil(total / limit) if limit > 0 and total > 0 else 1

    return {
        "items": complaints,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": total_pages
    }


@router.post("", response_model=ComplaintResponse)
def create_complaint(complaint_in: ComplaintCreate, db: Session = Depends(get_db)):
    # Generate unique Case ID
    total_count = db.query(Complaint).count()
    new_id = f"CC-2024-{9000 + total_count + random.randint(1, 99)}"

    # Check if mule account exists or create
    mule = db.query(MuleAccount).filter(MuleAccount.account_id == complaint_in.mule_account_id).first()
    if mule:
        mule.total_cases_linked += 1
        mule_cases = mule.total_cases_linked
    else:
        mule_cases = 1
        db_mule = MuleAccount(
            account_id=complaint_in.mule_account_id,
            account_holder="Identified Mule Beneficiary",
            bank_name=complaint_in.mule_bank_name or "Indian Bank",
            ifsc_code="IDIB0004521",
            total_cases_linked=1,
            risk_score=75.0
        )
        db.add(db_mule)

    # Initial risk level estimate
    base_score = 65.0
    if complaint_in.amount > 200000:
        base_score += 15.0
    if "Digital Arrest" in complaint_in.fraud_type or "Job" in complaint_in.fraud_type:
        base_score += 12.0
    if mule_cases > 2:
        base_score += 10.0
    
    risk_score = min(98.0, round(base_score, 1))
    risk_level = "HIGH" if risk_score >= 80 else ("MEDIUM" if risk_score >= 60 else "LOW")

    # Determine real-world timestamp at submission
    if complaint_in.complaint_time is not None:
        if complaint_in.complaint_time.tzinfo is not None:
            final_complaint_time = complaint_in.complaint_time.astimezone(datetime.timezone.utc).replace(tzinfo=None)
        else:
            final_complaint_time = complaint_in.complaint_time
    else:
        final_complaint_time = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)

    new_complaint = Complaint(
        id=new_id,
        complaint_time=final_complaint_time,
        victim_name=complaint_in.victim_name or "Complainant",
        victim_phone=complaint_in.victim_phone or "+91 98401 22334",
        victim_lat=complaint_in.victim_lat,
        victim_lng=complaint_in.victim_lng,
        victim_location_name=complaint_in.victim_location_name or "Chennai Cyber Jurisdiction",
        mule_account_id=complaint_in.mule_account_id,
        mule_bank_name=complaint_in.mule_bank_name or "State Bank of India",
        amount=complaint_in.amount,
        fraud_type=complaint_in.fraud_type,
        status="NEW",
        risk_level=risk_level,
        risk_score=risk_score
    )

    db.add(new_complaint)
    db.commit()
    db.refresh(new_complaint)

    # If High Risk, generate real-time Alert with exact server-side timestamp
    if risk_level == "HIGH":
        new_alert = Alert(
            complaint_id=new_id,
            timestamp=datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None),
            title=f"NEW INGEST: High-Risk {complaint_in.fraud_type} (₹{int(complaint_in.amount):,})",
            risk_level="HIGH",
            status="UNREAD",
            details=f"Complaint ingested for ₹{int(complaint_in.amount):,}. Mule: {complaint_in.mule_account_id}. ML prediction recommended.",
            predicted_zone="Pending ML Run"
        )
        db.add(new_alert)
        db.commit()

    return new_complaint

@router.get("/{complaint_id}", response_model=ComplaintResponse)
def get_complaint(complaint_id: str, db: Session = Depends(get_db)):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint

@router.patch("/{complaint_id}/status", response_model=ComplaintResponse)
def update_complaint_status(complaint_id: str, status: str, db: Session = Depends(get_db)):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    complaint.status = status

    # Sync associated alert status so unread alerts count updates properly
    alerts = db.query(Alert).filter(Alert.complaint_id == complaint_id).all()
    for alert in alerts:
        if status in ["ADVISORY_ISSUED", "PATROL_DISPATCHED"]:
            alert.status = "ADVISORY_SENT"
        elif status == "INVESTIGATING":
            alert.status = "INVESTIGATING"
        elif status == "RESOLVED":
            alert.status = "RESOLVED"

    db.commit()
    db.refresh(complaint)
    return complaint

