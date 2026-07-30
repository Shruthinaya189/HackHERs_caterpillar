# Caterpillar Equipment Rental Platform

## Module 2: Anomaly Intelligence, Vector Search & AI Copilot

### 🚀 Key Features Implemented:
1. **Isolation Forest Anomaly Detection**:
   - Analyzes telemetry streams (Engine Temp, Hydraulic Pressure, Idle Hours, Vibration, GPS Geofence) across 6,000 Caterpillar machines.
   - Categorizes telemetry anomalies into `Overheating Risk`, `High Idle Wastage`, `Unauthorized Move (Geofence Breach)`, and `Fuel Theft`.
2. **Sentence Transformers Vector Semantic Search**:
   - Encodes 6,000 Caterpillar machine records into 384-dimensional vector space using `all-MiniLM-L6-v2`.
   - Supports natural language query matching with real-time payload & price filtering.
3. **CAT-AI Conversational Copilot**:
   - Integrates with local **Ollama (`gemma3:1b`)** LLM with fallback rule engine.
   - Generates actionable maintenance protocols, troubleshooting steps, and fleet health reports.

---

### 🛠️ How to Run Module 2 Services:

#### Quick Start (Backend + Frontend together):
```powershell
python scripts/run_module2.py
```

#### Run FastAPI Backend Only:
```powershell
cd ai-services/module2_anomaly_search
uvicorn api:app --port 8002 --reload
```

#### Run React Frontend Only:
```powershell
cd frontend
npm run dev
```

---

### 🌐 Endpoints & Dashboards:
- **React Anomaly Dashboard**: `http://localhost:3000`
- **FastAPI Interactive Docs**: `http://localhost:8002/docs`
- **FastAPI Health Check**: `http://localhost:8002/health`
