import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database import engine, Base
from seed_data import init_db_if_empty
from routers import complaints, predict, hotspots, alerts, dashboard

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize SQLite tables and seed data if DB is empty
    print("[*] CrimeVision AI Backend starting up...")
    init_db_if_empty()
    print("[+] Database verified and ready.")
    yield
    print("[*] CrimeVision AI Backend shutting down...")

app = FastAPI(
    title="CrimeVision AI - Cybercrime Cash-Withdrawal Prediction Engine",
    description="Smart India Hackathon SIH26184: Predictive analytics tool forecasting likely cash-withdrawal locations from cybercrime complaint data for Police Cyber Cells.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for React frontend (Vite default port 5173 / 3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routers
app.include_router(dashboard.router)
app.include_router(complaints.router)
app.include_router(predict.router)
app.include_router(hotspots.router)
app.include_router(alerts.router)

@app.get("/api/health")
def health_check():
    return {
        "status": "HEALTHY",
        "service": "CrimeVision AI ML Core",
        "engine": "DBSCAN + Time Decay Spatial Forensics",
        "jurisdiction": "Chennai Central Cyber Command",
        "version": "1.0.0"
    }

@app.get("/")
def root():
    return {
        "app": "CrimeVision AI",
        "description": "Cybercrime Cash-Withdrawal Forecasting Platform for Police Cyber Cells",
        "docs": "/docs",
        "health": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
