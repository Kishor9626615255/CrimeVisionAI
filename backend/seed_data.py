import random
import datetime
import math
from sqlalchemy.orm import Session
from models import Complaint, MuleAccount, Alert, PredictionRecord
from database import SessionLocal, engine, Base

# Chennai Major ATM / Commercial Hotspot Zones (Ground Truth & Mule Clusters)
CHENNAI_HOTSPOT_HUBS = [
    {
        "name": "T. Nagar (Pondy Bazaar / Usman Rd)",
        "lat": 13.0418,
        "lng": 80.2341,
        "weight": 0.22,
        "atms": ["SBI E-Corner Pondy Bazaar", "HDFC Bank ATM Usman Rd", "ICICI Bank ATM Panagal Park", "Axis Bank 24/7 ATM South Usman Rd", "Canara Bank ATM GN Chetty Rd"],
        "jurisdiction": "R-1 Mambalam Police Cyber Cell / T. Nagar Zone"
    },
    {
        "name": "Anna Nagar (2nd & 5th Avenue Hub)",
        "lat": 13.0850,
        "lng": 80.2101,
        "weight": 0.18,
        "atms": ["HDFC ATM Shanthi Colony", "SBI ATM 2nd Avenue", "Kotak Mahindra ATM 5th Avenue", "Bank of Baroda Roundtana", "Punjab National Bank 3rd Ave"],
        "jurisdiction": "K-4 Anna Nagar Police Cyber Cell / West Zone"
    },
    {
        "name": "George Town / Parrys (Financial Hub)",
        "lat": 13.0902,
        "lng": 80.2885,
        "weight": 0.14,
        "atms": ["Indian Bank Main Branch Parrys", "SBI NSC Bose Road ATM", "Canara Bank Broadway ATM", "Union Bank Armenian St", "Federal Bank Beach Rd"],
        "jurisdiction": "B-1 North Beach Police Cyber Cell / Central Zone"
    },
    {
        "name": "Guindy / Kathipara Transit Junction",
        "lat": 13.0067,
        "lng": 80.2025,
        "weight": 0.12,
        "atms": ["ICICI ATM Olympia Tech Park", "SBI Guindy Industrial Estate", "Axis Bank GST Road ATM", "HDFC ATM Kathipara Junction", "Indian Overseas Bank Mount Rd"],
        "jurisdiction": "J-3 Guindy Police Cyber Cell / South Zone"
    },
    {
        "name": "Velachery (100 Feet Bypass Corridor)",
        "lat": 12.9815,
        "lng": 80.2180,
        "weight": 0.10,
        "atms": ["SBI ATM Velachery Main Rd", "HDFC ATM 100 Feet Rd", "Axis Bank Phoenix Mall ATM", "ICICI ATM Taramani Link Rd", "Kotak ATM Vijaya Nagar"],
        "jurisdiction": "J-7 Velachery Police Cyber Cell / South Zone"
    },
    {
        "name": "Koyambedu (Market & Metro Hub)",
        "lat": 13.0694,
        "lng": 80.1948,
        "weight": 0.09,
        "atms": ["SBI ATM Koyambedu Wholesale Market", "Canara Bank CMBT ATM", "HDFC ATM 100 Feet Rd", "Indian Bank Poonamallee High Rd"],
        "jurisdiction": "K-10 Koyambedu Police Cyber Cell / West Zone"
    },
    {
        "name": "Tambaram (South Suburb Rail Junction)",
        "lat": 12.9249,
        "lng": 80.1000,
        "weight": 0.08,
        "atms": ["SBI West Tambaram Market ATM", "HDFC ATM GST Road", "Indian Bank Shanmugam Rd", "Axis Bank Tambaram Sanatorium"],
        "jurisdiction": "S-11 Tambaram Police Cyber Cell / Tambaram Comm."
    },
    {
        "name": "Adyar / Besant Nagar (Coastal Zone)",
        "lat": 13.0012,
        "lng": 80.2565,
        "weight": 0.07,
        "atms": ["SBI LB Road ATM", "HDFC Bank Besant Nagar 2nd Ave", "ICICI ATM Adyar Depot", "Kotak Mahindra ATM Shastri Nagar"],
        "jurisdiction": "J-2 Adyar Police Cyber Cell / South Zone"
    }
]

# Chennai Residential / Victim Localities
VICTIM_LOCALITIES = [
    {"name": "Mylapore (Luz Church Rd)", "lat": 13.0368, "lng": 80.2676},
    {"name": "Nungambakkam (Sterling Rd)", "lat": 13.0594, "lng": 80.2425},
    {"name": "Kilpauk (Ormes Rd)", "lat": 13.0784, "lng": 80.2420},
    {"name": "Porur (Mount Poonamallee Rd)", "lat": 13.0382, "lng": 80.1565},
    {"name": "Alwarpet (TTK Road)", "lat": 13.0334, "lng": 80.2505},
    {"name": "Chromepet (GST Road)", "lat": 12.9516, "lng": 80.1462},
    {"name": "Perambur (Paper Mills Rd)", "lat": 13.1075, "lng": 80.2337},
    {"name": "Ashok Nagar (11th Avenue)", "lat": 13.0354, "lng": 80.2117},
    {"name": "Thiruvanmiyur (East Coast Rd)", "lat": 12.9830, "lng": 80.2594},
    {"name": "Ambattur (OT Bus Stand)", "lat": 13.1143, "lng": 80.1548},
    {"name": "Royapettah (Peters Rd)", "lat": 13.0558, "lng": 80.2625},
    {"name": "Kodambakkam (Arcot Rd)", "lat": 13.0524, "lng": 80.2209},
    {"name": "Madipakkam (Medavakkam Main Rd)", "lat": 12.9647, "lng": 80.1961},
    {"name": "Egmore (Gandhi Irwin Rd)", "lat": 13.0732, "lng": 80.2609},
    {"name": "Sholinganallur (OMR Junction)", "lat": 12.9010, "lng": 80.2279}
]

FRAUD_TYPES = [
    {"type": "Part-Time Job / Task Scam", "base_risk": 82, "avg_amount": 125000, "delay_hrs": (0.8, 2.2)},
    {"type": "Digital Arrest (CBI/Customs Scam)", "base_risk": 94, "avg_amount": 650000, "delay_hrs": (1.2, 3.5)},
    {"type": "Crypto & Stock Investment Scam", "base_risk": 88, "avg_amount": 420000, "delay_hrs": (1.5, 4.0)},
    {"type": "Instant Loan App Extortion", "base_risk": 78, "avg_amount": 75000, "delay_hrs": (0.5, 1.8)},
    {"type": "Electricity Bill / KYC Phishing", "base_risk": 74, "avg_amount": 45000, "delay_hrs": (0.4, 1.5)},
    {"type": "Credit Card Upgrade Vishing", "base_risk": 68, "avg_amount": 88000, "delay_hrs": (0.6, 2.0)},
    {"type": "Matrimonial / Romance Scam", "base_risk": 60, "avg_amount": 280000, "delay_hrs": (2.0, 6.0)}
]

INDIAN_BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Punjab National Bank", "Canara Bank", "Union Bank of India", "Kotak Mahindra Bank", "Indian Overseas Bank", "IndusInd Bank"]

FIRST_NAMES = ["Ramesh", "Suresh", "Priya", "Anand", "Venkatesh", "Kavitha", "Sundar", "Deepak", "Sneha", "Karthik", "Divya", "Arun", "Meenakshi", "Ganesh", "Bhavani", "Vijay", "Swaminathan", "Lakshmi", "Rajesh", "Naveen"]
LAST_NAMES = ["Kumar", "Rajan", "Sharma", "Natarajan", "Sundaram", "Subramanian", "Balaji", "Krishnan", "Iyer", "Venkataraman", "Pillai", "Murugan", "Reddy", "Patel", "Gupta", "Menon", "Chopra"]

def random_coords_around(lat, lng, radius_km=1.2):
    """Generate slightly perturbed coordinates within radius_km (approximate Gaussian distribution)."""
    # 1 deg lat ~ 111 km, 1 deg lng ~ 111 * cos(lat) km
    lat_offset = random.gauss(0, radius_km / 111.0 / 2.0)
    lng_offset = random.gauss(0, radius_km / (111.0 * math.cos(math.radians(lat))) / 2.0)
    return round(lat + lat_offset, 6), round(lng + lng_offset, 6)

def generate_synthetic_data(db: Session, count: int = 720):
    """Generate 700+ synthetic cybercrime records centered on Chennai."""
    print(f"[*] Generating {count} synthetic cybercrime cases centered on Chennai...")

    # 1. Create a pool of ~75 Mule Accounts (some repeat offenders)
    mule_accounts = []
    for i in range(1, 80):
        bank = random.choice(INDIAN_BANKS)
        bank_code = bank.split()[0].upper()[:4]
        acct_id = f"MULE-{bank_code}-{10000 + i}"
        holder = f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"
        ifsc = f"{bank_code}000{random.randint(1000, 9999)}"
        mule_accounts.append({
            "account_id": acct_id,
            "account_holder": holder,
            "bank_name": bank,
            "ifsc_code": ifsc,
            "preferred_hotspot": random.choice(CHENNAI_HOTSPOT_HUBS), # repeat mules frequent same hub
            "linked_cases": 0,
            "risk_score": random.randint(55, 98)
        })

    # Save initial Mule Accounts to DB
    for m in mule_accounts:
        db_mule = MuleAccount(
            account_id=m["account_id"],
            account_holder=m["account_holder"],
            bank_name=m["bank_name"],
            ifsc_code=m["ifsc_code"],
            total_cases_linked=1,
            risk_score=m["risk_score"],
            is_frozen_simulated=False,
            last_active_time=datetime.datetime.utcnow() - datetime.timedelta(days=random.randint(0, 20))
        )
        db.merge(db_mule)
    db.commit()

    now = datetime.datetime.utcnow()

    complaints_list = []
    alerts_list = []

    # Weighted selection for hotspot centers
    hotspot_choices = []
    for hub in CHENNAI_HOTSPOT_HUBS:
        hotspot_choices.extend([hub] * int(hub["weight"] * 100))

    for idx in range(1, count + 1):
        case_id = f"CC-2024-{8000 + idx}"
        
        # Temporal distribution: last 30 days, heavily weighted towards last 48 hours
        # 30% cases in last 48 hours, 40% in last 7 days, 30% in last 30 days
        roll = random.random()
        if roll < 0.30:
            time_offset_hours = random.uniform(0.1, 48.0)
        elif roll < 0.70:
            time_offset_hours = random.uniform(48.0, 168.0) # 2 to 7 days
        else:
            time_offset_hours = random.uniform(168.0, 720.0) # 7 to 30 days
        
        complaint_time = now - datetime.timedelta(hours=time_offset_hours)

        # Victim details
        victim_locality = random.choice(VICTIM_LOCALITIES)
        v_lat, v_lng = random_coords_around(victim_locality["lat"], victim_locality["lng"], radius_km=0.8)
        v_name = f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"
        v_phone = f"+91 9840{random.randint(100000, 999999)}"

        # Fraud profile
        fraud_profile = random.choice(FRAUD_TYPES)
        f_type = fraud_profile["type"]
        base_risk = fraud_profile["base_risk"]

        # Defrauded amount (with realistic log-normal variation)
        amount = round(random.lognormvariate(math.log(fraud_profile["avg_amount"]), 0.6), -2)
        amount = max(12000.0, min(1500000.0, amount))

        # Select Mule Account (some repeat frequently)
        mule = random.choice(mule_accounts)
        mule["linked_cases"] += 1

        # Determine Hotspot for withdrawal
        # 60% probability of using mule's preferred hub, 40% random commercial hub
        if random.random() < 0.60:
            assigned_hub = mule["preferred_hotspot"]
        else:
            assigned_hub = random.choice(hotspot_choices)

        # Ground truth withdrawal location (clustered around assigned hub with ~400-800m jitter)
        w_lat, w_lng = random_coords_around(assigned_hub["lat"], assigned_hub["lng"], radius_km=0.7)
        atm_name = random.choice(assigned_hub["atms"])
        
        delay_hrs = random.uniform(fraud_profile["delay_hrs"][0], fraud_profile["delay_hrs"][1])
        withdrawal_time = complaint_time + datetime.timedelta(hours=delay_hrs)

        # Compute initial risk score
        risk_score = base_risk + (10 if amount > 250000 else 0) + (8 if mule["linked_cases"] > 3 else 0)
        risk_score = min(99.0, max(35.0, risk_score + random.uniform(-6, 6)))

        if risk_score >= 80:
            risk_level = "HIGH"
        elif risk_score >= 60:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"

        # Status: Recent cases (< 12 hours) might still be "NEW" or "INVESTIGATING"
        if time_offset_hours < 6.0:
            status = random.choice(["NEW", "NEW", "INVESTIGATING"])
            # Some active cases have not resolved actual withdrawal yet
            is_resolved = random.random() < 0.25
        elif time_offset_hours < 24.0:
            status = random.choice(["INVESTIGATING", "PATROL_DISPATCHED", "ADVISORY_ISSUED"])
            is_resolved = random.random() < 0.60
        else:
            status = random.choice(["RESOLVED", "RESOLVED", "ADVISORY_ISSUED", "INVESTIGATING"])
            is_resolved = True

        actual_lat = w_lat if is_resolved else None
        actual_lng = w_lng if is_resolved else None
        actual_time = withdrawal_time if is_resolved else None
        actual_loc = assigned_hub["name"] if is_resolved else None
        actual_atm = atm_name if is_resolved else None

        complaint = Complaint(
            id=case_id,
            complaint_time=complaint_time,
            victim_name=v_name,
            victim_phone=v_phone,
            victim_lat=v_lat,
            victim_lng=v_lng,
            victim_location_name=victim_locality["name"],
            mule_account_id=mule["account_id"],
            mule_bank_name=mule["bank_name"],
            amount=amount,
            fraud_type=f_type,
            status=status,
            risk_level=risk_level,
            risk_score=round(risk_score, 1),
            actual_withdrawal_lat=actual_lat,
            actual_withdrawal_lng=actual_lng,
            actual_withdrawal_time=actual_time,
            actual_withdrawal_location_name=actual_loc,
            actual_withdrawal_atm=actual_atm
        )
        complaints_list.append(complaint)

        # Generate live alerts for high risk cases
        if (risk_level == "HIGH" and time_offset_hours < 72.0) or (amount > 300000 and time_offset_hours < 48.0):
            alert = Alert(
                complaint_id=case_id,
                timestamp=complaint_time + datetime.timedelta(minutes=random.randint(5, 25)),
                title=f"CRITICAL: High-Risk {f_type} (₹{int(amount):,})",
                risk_level="CRITICAL" if amount > 400000 else "HIGH",
                status="UNREAD" if time_offset_hours < 12.0 else random.choice(["INVESTIGATING", "ADVISORY_SENT"]),
                details=f"Defrauded amount ₹{int(amount):,}. Mule ID: {mule['account_id']} ({mule['bank_name']}). High-probability cashout predicted near {assigned_hub['name']}.",
                predicted_zone=assigned_hub["name"]
            )
            alerts_list.append(alert)

    # Bulk insert into database
    print(f"[*] Seeding {len(complaints_list)} complaints into SQLite...")
    db.bulk_save_objects(complaints_list)
    db.commit()

    print(f"[*] Seeding {len(alerts_list)} live alert notifications...")
    db.bulk_save_objects(alerts_list)
    db.commit()

    # Update Mule Account total_cases_linked
    for m in mule_accounts:
        db.query(MuleAccount).filter(MuleAccount.account_id == m["account_id"]).update(
            {"total_cases_linked": m["linked_cases"]}
        )
    db.commit()

    print("[+] Database seeding complete! Total records created successfully.")

def init_db_if_empty():
    """Create tables and seed if database is empty."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        existing_count = db.query(Complaint).count()
        if existing_count == 0:
            print("[*] Empty database detected. Initializing with synthetic Chennai cybercrime dataset...")
            generate_synthetic_data(db, count=720)
        else:
            print(f"[+] Existing database found with {existing_count} complaint records.")
    finally:
        db.close()

if __name__ == "__main__":
    init_db_if_empty()
