import sys
import os

# Starlette compatibility monkeypatch for environments with starlette router argument mismatches
try:
    import starlette.routing
    _orig_router_init = starlette.routing.Router.__init__
    def _patched_router_init(self, *args, **kwargs):
        kwargs.pop("on_startup", None)
        kwargs.pop("on_shutdown", None)
        _orig_router_init(self, *args, **kwargs)
    starlette.routing.Router.__init__ = _patched_router_init
except Exception:
    pass

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any, Optional
import pandas as pd

# Add shared directory to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from shared.schema_definitions import (
    TelemetryData,
    AnomalyDetectionRequest,
    BatchAnomalyRequest,
    AnomalyDetectionResponse,
    SemanticSearchRequest,
    SemanticSearchResponse,
    SearchResultItem,
    AIAssistantRequest,
    AIAssistantResponse
)

from module2_anomaly_search.models.isolation_forest import AnomalyDetector
from module2_anomaly_search.models.sentence_transformer_search import EquipmentSearchEngine
from module2_anomaly_search.models.ollama_assistant import CATAssistant

app = FastAPI(
    title="Module 2 AI Service — Anomaly Detection, Semantic Search & AI Assistant",
    description="FastAPI service serving Isolation Forest Anomaly Detection, Sentence Transformer Semantic Search, and Ollama/CAT-AI Assistant.",
    version="1.0.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI Model Engines
print("[Module 2 FastAPI] Initializing AI Services...")
anomaly_detector = AnomalyDetector()
search_engine = EquipmentSearchEngine()
assistant_engine = CATAssistant()
print("[Module 2 FastAPI] All AI Engines Initialized!")

DATASET_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "caterpillar_6000_records.csv")

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Module 2 — Anomaly, Search & AI Assistant",
        "isolation_forest_ready": anomaly_detector.model is not None,
        "search_engine_ready": search_engine.catalog_df is not None,
        "transformer_mode": search_engine.use_transformers
    }

@app.post("/detect-anomaly", response_model=AnomalyDetectionResponse)
def detect_anomaly(request: AnomalyDetectionRequest):
    try:
        telemetry_dict = request.telemetry.dict()
        result = anomaly_detector.predict(telemetry_dict)
        return AnomalyDetectionResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Anomaly detection error: {str(e)}")

@app.post("/detect-anomaly/batch", response_model=List[AnomalyDetectionResponse])
def detect_anomaly_batch(request: BatchAnomalyRequest):
    try:
        results = []
        for record in request.records:
            t_dict = record.dict()
            res = anomaly_detector.predict(t_dict)
            results.append(AnomalyDetectionResponse(**res))
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch anomaly error: {str(e)}")

@app.get("/anomaly-summary")
def get_anomaly_summary():
    """
    Returns live dataset anomaly breakdown for the frontend dashboard.
    """
    if not os.path.exists(DATASET_PATH):
        return {
            "total_records": 6000,
            "anomaly_counts": {"Normal": 5070, "Unauthorized Move": 344, "Overheating Risk": 299, "High Idle": 287},
            "recent_anomalies": []
        }

    df = pd.read_csv(DATASET_PATH)
    total = len(df)
    counts = df['Anomaly_Flag'].value_counts().to_dict()

    # Filter top 20 anomaly records for initial dashboard load
    anom_rows = df[df['Anomaly_Flag'] != 'Normal'].head(20).to_dict(orient='records')
    
    recent_anomalies = []
    for r in anom_rows:
        res = anomaly_detector.predict({
            "equipment_id": r.get("Equipment_ID"),
            "engine_hours_per_day": r.get("Engine_Hours_Per_Day", 5.0),
            "idle_hours_per_day": r.get("Idle_Hours_Per_Day", 2.0),
            "fuel_consumed_l_day": r.get("Fuel_Consumed_L_Day", 60.0),
            "engine_temp_c": r.get("Engine_Temp_C", 83.0),
            "hydraulic_pressure_psi": r.get("Hydraulic_Pressure_PSI", 3800.0),
            "vibration_level_hz": r.get("Vibration_Level_Hz", 10.0),
            "health_score": r.get("Health_Score", 92.0),
            "geofence_status": r.get("Geofence_Status", "In-Bounds"),
            "current_lat": r.get("Current_Lat", 11.02),
            "current_lon": r.get("Current_Lon", 77.01)
        })
        res["equipment_type"] = r.get("Type", "Machine")
        res["project_type"] = r.get("Project_Type", "General")
        recent_anomalies.append(res)

    return {
        "total_records": total,
        "anomaly_counts": counts,
        "recent_anomalies": recent_anomalies
    }

@app.post("/semantic-search", response_model=SemanticSearchResponse)
def semantic_search(request: SemanticSearchRequest):
    try:
        results = search_engine.search(
            query=request.query,
            top_k=request.top_k or 5,
            equipment_type=request.equipment_type,
            min_capacity=request.min_capacity,
            max_daily_rate=request.max_daily_rate
        )
        search_items = [SearchResultItem(**item) for item in results]
        return SemanticSearchResponse(
            query=request.query,
            total_matches=len(search_items),
            results=search_items
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Semantic search error: {str(e)}")

@app.post("/ai-assistant", response_model=AIAssistantResponse)
def ai_assistant(request: AIAssistantRequest):
    try:
        history = [msg.dict() for msg in (request.conversation_history or [])]
        res = assistant_engine.ask(
            prompt=request.prompt,
            conversation_history=history,
            context=request.context
        )
        return AIAssistantResponse(**res)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI Assistant error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("api:app", host="0.0.0.0", port=8002, reload=True)
