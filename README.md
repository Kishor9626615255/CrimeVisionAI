# CrimeVision AI 🛡️
### Cybercrime Cash-Withdrawal Predictive Forensics & Command Platform
**Smart India Hackathon Problem Statement SIH26184 (Ministry of Home Affairs)**

> CrimeVision AI is an advisory and decision-support intelligence platform built for Police Cyber Crime Cells. It forecasts likely cash-withdrawal ATM locations and time windows from cybercrime complaint telemetry using DBSCAN spatial clustering, exponential time-decay weighting, and mule syndicate link analysis.

---

## 🚀 Key Features

1. **SOC Command Dashboard**:
   - 4 Real-time stat cards (Total Complaints, High-Risk Cases, Potential Hotspots, Live Alerts).
   - CartoDB Dark Matter geospatial summary map.
   - 14-day chronological cyber fraud volume & high-risk surge Recharts line chart.
   - Modus Operandi category breakdown Donut chart with side legend.
   - Live Cyber Crime Ingestion & Threat timeline stream.

2. **DBSCAN + Time-Decay Predictive ML Engine**:
   - Scikit-learn DBSCAN with Haversine distance metric clustered over historical cashout points in Chennai.
   - Exponential time-decay function weighting recent cash-outs higher.
   - Mule account repeat recidivism multiplier and transit corridor proximity models.
   - Outputs **Top-5 Ranked Withdrawal Zones** with confidence %, estimated withdrawal windows, priority ATMs, and patrol jurisdiction advisories.
   - Dynamic **Forensic Explainability Vectors** (human-readable reasons detailing mule linkage, modus velocity, and financial magnitude).

3. **Spatial Risk Heatmap**:
   - Full-screen interactive Leaflet map with CartoDB Dark Matter tiles (no API keys required).
   - Soft, glowing density blobs (blue/teal -> amber -> neon red).
   - Multidimensional filters: Date range (24h, 7d, 30d, all), Modus Operandi, Risk Level.
   - Interactive zone inspector drawer displaying incident counts, cumulative defrauded amounts, and surveillance radii.

4. **Case Management & Ingestion**:
   - Sortable, filterable repository of 720+ seeded cybercrime FIR cases.
   - Side drawer with full case details, victim geo-coordinates, and beneficiary mule intelligence.
   - **Ingest Complaint Modal** with 1-click test scenarios (Digital Arrest ₹7.5L, Task Scam ₹1.8L, Stock Scam ₹4.2L) for immediate evaluator testing.

5. **Live Tactical Alerts Feed**:
   - Prioritized feed of high-risk cases crossing urgency thresholds.
   - Advisory action buttons: **Simulate Freeze Request** (transmits simulated NPCI/1930 notice) and **Simulate Patrol Alert**.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Backend** | Python 3.10+, FastAPI, Uvicorn, SQLAlchemy, Pydantic |
| **ML & Analytics** | Scikit-learn (DBSCAN, Haversine metric), NumPy, Pandas |
| **Database** | SQLite (`crimevision.db` with clean SQLAlchemy ORM for trivial MySQL/PostgreSQL migration) |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide React Icons |
| **Mapping** | Leaflet + OpenStreetMap + CartoDB Dark Matter basemap tiles |
| **Visualizations** | Recharts (Area, Line, Donut charts) |

---

## ⚡ Quick Start Guide (2 Commands)

### 1. Start the Backend API Server
```bash
# From workspace root
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
*The database automatically seeds 720+ realistic Chennai cybercrime cases and alert notifications on first startup.*

### 2. Start the Frontend Dev Server
```bash
# In a new terminal
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 🔐 Evaluator Login Credentials

- **1-Click Login**: Click the **"1-Click Hackathon Evaluator Login"** button on the login screen.
- **Manual Credentials**:
  - Username: `officer.ramanathan`
  - Passcode: `cybercell@2024`

---

## 🧪 Running Automated Tests

Run the complete end-to-end test suite:
```bash
python test_full_suite.py
```
Outputs verification for all API routes, ML DBSCAN predictions, SQLite queries, and frontend availability.
