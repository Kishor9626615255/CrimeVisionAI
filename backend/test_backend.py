import sys
import os

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

# Add backend to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal, engine, Base
from seed_data import init_db_if_empty
from models import Complaint, Alert, MuleAccount
from ml_engine import ml_engine

def run_tests():
    print("=== Testing Database Initialization & Seeding ===")
    init_db_if_empty()

    db = SessionLocal()
    try:
        complaint_count = db.query(Complaint).count()
        alert_count = db.query(Alert).count()
        mule_count = db.query(MuleAccount).count()

        print(f"[OK] Total Complaints in DB: {complaint_count}")
        print(f"[OK] Total Alerts in DB: {alert_count}")
        print(f"[OK] Total Mule Accounts in DB: {mule_count}")

        assert complaint_count >= 500, f"Expected at least 500 complaints, got {complaint_count}"
        assert alert_count > 0, "Expected alerts to be generated"

        print("\n=== Testing ML Prediction Engine ===")
        sample_case = db.query(Complaint).filter(Complaint.risk_level == "HIGH").first()
        if not sample_case:
            sample_case = db.query(Complaint).first()

        print(f"Running prediction for Case ID: {sample_case.id} (Type: {sample_case.fraud_type}, Amount: Rs.{sample_case.amount})")
        prediction = ml_engine.predict_for_complaint(sample_case, db)

        print(f"[OK] Overall Risk Score: {prediction['overall_risk_score']}/100 ({prediction['overall_risk_level']})")
        print(f"[OK] Top-5 Predicted Withdrawal Zones:")
        for z in prediction["predicted_zones"]:
            print(f"    Rank #{z['rank']}: {z['zone_name']} (Confidence: {z['confidence_score']}%, Radius: {z['radius_meters']}m, Dist: {z['dist_km']}km)")
            print(f"        ATMs: {', '.join(z['nearest_atms'][:2])}")
            print(f"        Window: {z['estimated_window']}")

        print(f"\n[OK] Forensic Explainability Breakdown:")
        for factor in prediction["explainability"]:
            title = factor['title'].replace('\u20b9', 'Rs.')
            desc = factor['description'].replace('\u20b9', 'Rs.')
            print(f"    * [{factor['impact']}] {title}: {desc}")

        assert len(prediction["predicted_zones"]) == 5, f"Expected 5 predicted zones, got {len(prediction['predicted_zones'])}"
        assert len(prediction["explainability"]) >= 3, "Expected at least 3 explainability factors"

        print("\n=== ALL BACKEND ML TESTS PASSED SUCCESSFULLY! ===")
    finally:
        db.close()

if __name__ == "__main__":
    run_tests()
