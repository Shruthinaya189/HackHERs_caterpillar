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
# AI-Powered Construction Equipment Rental Platform — End-to-End Project Flow

## 1. High-Level Flow (Start → End)

```
Consumer/Dealer Signup & Login
        │
        ▼
Equipment Discovery (Search / AI Recommendation / Semantic Search)
        │
        ▼
Booking Request (Consumer selects equipment + dates)
        │
        ▼
AI Validation Layer
   ├── Fleet Recommendation (best equipment match)
   ├── Trust/Credit Score Check (consumer reliability)
   └── Nearby Allocation (closest available unit)
        │
        ▼
Dealer Approval / Auto-Approval
        │
        ▼
Rental Confirmed → SMTP Notification Sent
        │
        ▼
Equipment Dispatch → QR/RFID Check-Out → GPS Tracking Begins
        │
        ▼
LIVE MONITORING (during rental period)
   ├── Telemetry ingestion (engine hours, temp, fuel, load)
   ├── Isolation Forest → Anomaly Detection (theft, idle, geofence breach)
   ├── Machine Health Score + Dynamic Depreciation updates
   └── Predictive Maintenance alerts pushed to Dealer
        │
        ▼
Equipment Return → QR/RFID Check-In
        │
        ▼
Post-Rental Processing
   ├── Penalty Engine (late return / damage / overuse)
   ├── Trust Score Update (consumer)
   └── Machine Health Record Updated (dealer's fleet history)
        │
        ▼
Data Feedback Loop → Feeds back into:
   ├── Demand Forecasting model (XGBoost)
   ├── Rental Duration model (CatBoost)
   └── Semantic Search index (Sentence Transformers)
        │
        ▼
Dealer Dashboard: Analytics, Forecasts, Fleet Health, Anomaly Reports
Consumer Dashboard: Rental History, Recommendations, AI Assistant Q&A
```

---

## 2. Stage-by-Stage Explanation

### Stage 1 — Authentication & Onboarding
Dealer and Consumer sign up through **separate portals**. JWT tokens issued on login; RBAC middleware decides what each role can access (dealer sees fleet management, consumer sees booking/search).

**Tech:** Node.js/Express backend, MongoDB (`users`, `dealers`, `consumers` collections), JWT, bcrypt for password hashing.

### Stage 2 — Equipment Discovery
Consumer searches equipment two ways:
- **Keyword/filter search** → standard MongoDB query (type, location, price, availability).
- **Natural language search** (e.g. "need something for digging trenches on rocky terrain") → **Sentence Transformers** embed the query and match against pre-embedded equipment descriptions using cosine similarity.

**Model used:** Sentence Transformers (`all-MiniLM-L6-v2` or similar lightweight model) for semantic search.

### Stage 3 — AI Fleet Recommendation
When a consumer describes a project (terrain, workload, project type), the **Fleet Recommendation engine** looks at historical projects with similar attributes and recommends the optimal equipment combination — not just single-item matching.

**Model used:** Similarity-based recommendation (nearest-neighbor over historical project embeddings/features) + optionally a trained classifier to rank equipment suitability.

### Stage 4 — Booking Validation
Before confirming a booking, three checks run in parallel:
- **Trust/Credit Scoring** — consumer's rental history (late returns, damages) scored to flag risk.
- **Nearby Equipment Allocation** — geospatial query (MongoDB `$geoNear`) finds the closest available unit to reduce logistics cost.
- **Availability check** — real-time equipment status from tracking system.

**Tech:** MongoDB geospatial indexes, a rules/scoring function (can be a simple weighted formula or a small trained model on historical penalty data).

### Stage 5 — Rental Confirmation & Notification
On approval (dealer manual or auto-approval rules), a confirmation triggers **SMTP-based email notifications** to both parties with booking details, pickup instructions, and terms.

**Tech:** Nodemailer + SMTP (Gmail/SendGrid), email templates.

### Stage 6 — Dispatch & Real-Time Tracking
Equipment is checked out via **QR/RFID scan**, which flips its status to "in-use" and starts **GPS tracking**. From this point, telemetry data (simulated for hackathon via synthetic data generator) streams in continuously.

**Tech:** QR code generation/scanning (frontend camera API or code library), GPS coordinates stored per equipment, WebSocket or polling for live map updates.

### Stage 7 — Live Monitoring & Anomaly Detection
While in use, telemetry (engine hours, temperature, fuel level, idle time, GPS position) is fed into:
- **Isolation Forest** — flags anomalies in real time: fuel theft (sudden fuel drop), excessive idling, overheating, unauthorized movement, geofence violations.
- **Machine Health Score** — a computed metric combining engine hours, temperature trends, fuel efficiency, and workload to represent current equipment condition (0–100 scale).
- **Dynamic Depreciation** — asset value recalculated continuously based on health score and usage intensity (not just a flat straight-line depreciation).
- **Predictive Maintenance** — XGBoost model flags equipment likely to fail soon based on usage patterns, triggering a proactive maintenance alert to the dealer before a breakdown happens.

**Models used:** Isolation Forest (unsupervised anomaly detection), XGBoost (supervised — trained on synthetic maintenance/failure labels).

### Stage 8 — Return & Post-Rental Processing
On return, QR/RFID check-in closes the rental. The **Penalty Engine** checks for late return, excess usage, or damage (from telemetry deltas) and calculates penalties automatically. The consumer's **Trust Score** updates based on this rental's outcome, feeding back into future booking approvals.

**Tech:** Rule-based penalty calculation (can be a formula, doesn't need ML) + score update stored in MongoDB.

### Stage 9 — Feedback Loop into AI Models
Every completed rental adds a new data point that (in a real production system) would retrain/update:
- **Demand Forecasting** (XGBoost) — predicts future demand per equipment type/location, so dealers can proactively allocate fleet instead of reacting to shortages.
- **Rental Duration Prediction** (CatBoost) — predicts how long a given rental is likely to last based on project type/equipment/consumer history, useful for fleet planning.
- **Semantic Search index** — new equipment descriptions/usage patterns get embedded and added to the search index.

**Models used:** XGBoost (demand forecasting), CatBoost (duration prediction).

### Stage 10 — AI Assistant Layer (cuts across all stages)
A **local LLM (Ollama running Qwen or Llama)** sits on top of everything as a conversational layer:
- Answers natural-language questions ("Which excavators are due for maintenance this week?")
- Explains *why* a recommendation was made (explainable AI — pulls from the recommendation engine's feature weights and states them in plain language)
- Acts as document Q&A over rental agreements/manuals

**Model used:** Ollama (Qwen2.5 or Llama 3.x, local inference — no external API cost, good for demo reliability without internet dependency).

### Stage 11 — Dashboards
- **Dealer Dashboard:** fleet utilization, machine health across all equipment, demand forecast charts, anomaly reports, maintenance alerts.
- **Consumer Dashboard:** rental history, active bookings, AI recommendations, chat with AI Assistant.

**Tech:** React + Recharts/Chart.js for visualizations.

---

## 3. Tech Stack Summary

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Tailwind CSS, Recharts/Chart.js, Axios |
| Backend (core API) | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM), geospatial indexing for nearby allocation |
| Authentication | JWT, bcrypt, RBAC middleware |
| Notifications | Nodemailer + SMTP (Gmail/SendGrid) |
| AI Services | Python, FastAPI (serving layer for all models) |
| Real-time tracking | GPS coordinates + QR/RFID scan events, WebSocket/polling |
| Deployment | Docker Compose (local) → Render/Vercel/Railway (hosted demo) |
| Version control | Git + GitHub (monorepo) |

## 4. AI/ML Model Usage Summary

| Model | Purpose | Type |
|---|---|---|
| **XGBoost** | Demand Forecasting, Predictive Maintenance | Supervised (regression/classification) |
| **CatBoost** | Rental Duration Prediction | Supervised (regression) |
| **Isolation Forest** | Anomaly Detection (fuel theft, idle, overheating, geofence violation) | Unsupervised |
| **Sentence Transformers** | Semantic Search (natural-language equipment search) | Embedding-based similarity |
| **Ollama (Qwen/Llama)** | AI Assistant, explainable recommendations, document Q&A | Local LLM inference |
| Rule-based scoring | Trust/Credit Scoring, Penalty Engine, Nearby Allocation | Deterministic logic (not ML, but AI-strategy-labeled) |

## 5. Why This Flow Works for Judges
- It's a **closed loop**: booking → live monitoring → return → feedback into models → better future recommendations. This shows the system *improves itself*, not just tracks assets.
- Every AI component maps to a **real business pain point** (idle fleet, breakdowns, theft, poor utilization) rather than being AI for AI's sake.
- The **local LLM** angle (Ollama) is a strong differentiator — no external API dependency, works offline during the demo, and gives explainability which most rental systems lack entirely.
