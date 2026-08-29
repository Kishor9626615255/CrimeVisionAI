import urllib.request
import json
import sys

BASE_URL = "https://crimevision-ai-final.onrender.com/api"
FRONTEND_URL = "http://localhost:5173"

def request_json(url, method="GET", data=None):
    headers = {"Content-Type": "application/json"}
    body = json.dumps(data).encode("utf-8") if data else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode("utf-8"))

def main():
    print("=================================================================")
    print("      CRIMEVISION AI - FULL SUITE INTEGRATION & VERIFICATION     ")
    print("=================================================================")

    # 1. Health
    health = request_json(f"{BASE_URL}/health")
    print(f"[OK] Health Check: {health['status']} - {health['service']}")

    # 2. Dashboard Summary
    summary = request_json(f"{BASE_URL}/dashboard/summary")
    print(f"[OK] Dashboard Summary:")
    print(f"     Total Complaints: {summary['total_complaints']}")
    print(f"     High-Risk Cases: {summary['high_risk_cases']}")
    print(f"     Potential Hotspots: {summary['potential_hotspots']}")
    print(f"     Active Alerts: {summary['active_alerts']}")
    print(f"     Total Defrauded: Rs.{summary['total_amount_defrauded']:,.2f}")

    assert summary['total_complaints'] >= 500
    assert summary['high_risk_cases'] > 0
    assert summary['potential_hotspots'] >= 5

    # 3. Trends & Breakdown
    trends = request_json(f"{BASE_URL}/dashboard/trends")
    print(f"[OK] Dashboard Trends: {len(trends)} time series points received.")
    
    breakdown = request_json(f"{BASE_URL}/dashboard/fraud-breakdown")
    print(f"[OK] Modus Operandi Breakdown: {len(breakdown)} fraud categories analyzed.")
    for b in breakdown[:3]:
        print(f"     * {b['fraud_type']}: {b['count']} cases ({b['percentage']}%)")

    # 4. Ingest New Complaint
    new_case_payload = {
        "victim_name": "Dr. R. Anandhakrishnan",
        "victim_phone": "+91 98401 99221",
        "victim_lat": 13.0784,
        "victim_lng": 80.2420,
        "victim_location_name": "Kilpauk (Ormes Rd)",
        "mule_account_id": "MULE-SBIN-10024",
        "mule_bank_name": "State Bank of India",
        "amount": 850000.0,
        "fraud_type": "Digital Arrest (CBI/Customs Scam)"
    }
    new_case = request_json(f"{BASE_URL}/complaints", method="POST", data=new_case_payload)
    print(f"\n[OK] Complaint Ingestion Successful: Case ID {new_case['id']} (Amount: Rs.{new_case['amount']:,.2f})")

    # 5. Run ML Prediction on Ingested Case
    pred = request_json(f"{BASE_URL}/predict/{new_case['id']}", method="POST")
    print(f"[OK] ML DBSCAN Prediction Execution:")
    print(f"     Case ID: {pred['complaint_id']}")
    print(f"     Overall Risk Score: {pred['overall_risk_score']}/100 ({pred['overall_risk_level']})")
    print(f"     Top-5 Forecasted Withdrawal Zones:")
    for z in pred['predicted_zones']:
        print(f"       #{z['rank']} {z['zone_name']} | Conf: {z['confidence_score']}% | Window: {z['estimated_window']}")
        print(f"          Target ATMs: {', '.join(z['nearest_atms'][:2])}")
        print(f"          SOP: {z['recommended_action']}")

    print(f"     Forensic Explainability Vectors:")
    for exp in pred['explainability']:
        desc = exp['description'].replace('\u20b9', 'Rs.')
        title = exp['title'].replace('\u20b9', 'Rs.')
        print(f"       - [{exp['impact']}] {title}: {desc}")

    assert len(pred['predicted_zones']) == 5
    assert len(pred['explainability']) >= 3

    # 6. Hotspots
    hotspots = request_json(f"{BASE_URL}/hotspots?date_range=30d")
    print(f"\n[OK] Hotspots Spatial Layer: {hotspots['total_points']} incident points, {len(hotspots['zones'])} cluster hubs.")

    # 7. Alerts & Actions
    alerts = request_json(f"{BASE_URL}/alerts?status=UNREAD&limit=10")
    print(f"[OK] Live Alerts Feed: {len(alerts)} unread high-risk alerts.")
    if alerts:
        test_alert_id = alerts[0]['id']
        action_res = request_json(
            f"{BASE_URL}/alerts/{test_alert_id}/action",
            method="POST",
            data={"action": "SIMULATE_FREEZE_REQUEST", "notes": "Automated SIH Verification"}
        )
        print(f"[OK] Simulated Freeze Request Action: {action_res['message']} (New Status: {action_res['new_status']})")

    # 8. Frontend Dev Server Check
    with urllib.request.urlopen(FRONTEND_URL) as f_resp:
        print(f"\n[OK] Frontend Server (Vite React SPA): HTTP {f_resp.status} OK at {FRONTEND_URL}")

    print("\n=================================================================")
    print("   ALL CRIMEVISION AI END-TO-END TESTS PASSED WITH 100% SUCCESS! ")
    print("=================================================================")

if __name__ == "__main__":
    main()
