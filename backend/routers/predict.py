import json
import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Complaint, PredictionRecord, Alert
from schemas import PredictionResponse
from ml_engine import ml_engine

router = APIRouter(prefix="/api/predict", tags=["Prediction"])

@router.post("/{complaint_id}", response_model=PredictionResponse)
def run_prediction(complaint_id: str, db: Session = Depends(get_db)):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail=f"Complaint {complaint_id} not found")

    # Run ML prediction engine
    result = ml_engine.predict_for_complaint(complaint, db)

    # Persist or update PredictionRecord
    pred_record = db.query(PredictionRecord).filter(PredictionRecord.complaint_id == complaint_id).first()
    if not pred_record:
        pred_record = PredictionRecord(
            complaint_id=complaint_id,
            prediction_timestamp=result["prediction_timestamp"],
            risk_score=result["overall_risk_score"],
            risk_level=result["overall_risk_level"],
            explainability_json=json.dumps(result["explainability"]),
            predicted_zones_json=json.dumps(result["predicted_zones"]),
            summary_text=result["summary_text"],
            time_decay_factor=result["time_decay_factor"],
            mule_repeat_flag=result["mule_repeat_flag"]
        )
        db.add(pred_record)
    else:
        pred_record.prediction_timestamp = result["prediction_timestamp"]
        pred_record.risk_score = result["overall_risk_score"]
        pred_record.risk_level = result["overall_risk_level"]
        pred_record.explainability_json = json.dumps(result["explainability"])
        pred_record.predicted_zones_json = json.dumps(result["predicted_zones"])
        pred_record.summary_text = result["summary_text"]
        pred_record.time_decay_factor = result["time_decay_factor"]
        pred_record.mule_repeat_flag = result["mule_repeat_flag"]

    # Update Complaint's computed score and level
    complaint.risk_score = result["overall_risk_score"]
    complaint.risk_level = result["overall_risk_level"]
    if complaint.status == "NEW":
        complaint.status = "INVESTIGATING"

    # Update associated alert predicted zone
    top_zone = result["predicted_zones"][0]["zone_name"] if result["predicted_zones"] else "T. Nagar Hub"
    alert = db.query(Alert).filter(Alert.complaint_id == complaint_id).first()
    if alert:
        alert.predicted_zone = top_zone
        alert.details = f"ML Analysis: {result['summary_text']}"

    db.commit()

    return result

@router.get("/{complaint_id}", response_model=PredictionResponse)
def get_prediction(complaint_id: str, db: Session = Depends(get_db)):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail=f"Complaint {complaint_id} not found")

    pred_record = db.query(PredictionRecord).filter(PredictionRecord.complaint_id == complaint_id).first()
    if pred_record:
        try:
            zones = json.loads(pred_record.predicted_zones_json)
            # Check if cached zones have valid dist_km and distinct scores
            if zones and all("dist_km" in z for z in zones) and len(set(z.get("confidence_score") for z in zones)) > 1:
                return {
                    "complaint_id": complaint_id,
                    "prediction_timestamp": pred_record.prediction_timestamp,
                    "overall_risk_score": pred_record.risk_score,
                    "overall_risk_level": pred_record.risk_level,
                    "predicted_zones": zones,
                    "explainability": json.loads(pred_record.explainability_json),
                    "summary_text": pred_record.summary_text or f"Forensic ML prediction for Case {complaint_id}: {pred_record.risk_level} risk level.",
                    "time_decay_factor": pred_record.time_decay_factor if pred_record.time_decay_factor is not None else 0.85,
                    "mule_repeat_flag": pred_record.mule_repeat_flag if pred_record.mule_repeat_flag is not None else False
                }
        except Exception:
            pass # Fall through to live re-compute

    # Re-compute and update cache with fresh ML prediction
    return run_prediction(complaint_id, db)

