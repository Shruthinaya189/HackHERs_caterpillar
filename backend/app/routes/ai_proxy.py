from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import random

router = APIRouter(prefix="/api/ai", tags=["AI & Model Services Proxy"])

class ChatMessage(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str
    model: str
    explainable_weights: Optional[dict] = None

# Pre-programmed Qwen/Llama replies for explainable AI recommendations
CHAT_REPLIES = [
    {
        "keywords": ["rock", "terrain", "dig", "excavator"],
        "reply": "Based on our historical similarity-based recommender, for wet/rocky terrains, I recommend the CAT 336 Heavy Excavator (EQX1007) equipped with rock-penetration bucket tips. The model weights project a 94.2% completion speed efficiency compared to smaller tracked excavator alternatives.",
        "weights": {"bucket_penetration_force": 0.88, "undercarriage_ground_clearance": 0.72}
    },
    {
        "keywords": ["trust", "score", "score?"],
        "reply": "Your dynamically tracked Contractor Trust Score is 88/100 (High Reliability). Factors: +10 for on-time QR check-in on EQX1001, -5 for a 4-day late check-out extension breach on Bulldozer EQX1003, and +3 for normal engine telemetry patterns (no load abuse recorded).",
        "weights": {"payment_on_time": 0.9, "duration_adherence": -0.4, "telemetry_abuse": 0.0}
    },
    {
        "keywords": ["site", "s003", "near", "closest"],
        "reply": "Geospatial queries matching S003 show that CAT 313 Excavator (EQX1004) is only 2.4 miles away. Mobilizing this unit is predicted to reduce transport CO2 emissions by 14% and logistic expenses by $180.",
        "weights": {"mobilization_distance": -0.85, "fuel_saving_factor": 0.6}
    }
]

@router.post("/chat", response_model=ChatResponse)
async def ai_assistant_chat(chat_input: ChatMessage):
    query = chat_input.message.lower()
    
    # Match keywords
    for reply in CHAT_REPLIES:
        if any(kw in query for kw in reply["keywords"]):
            return ChatResponse(
                response=reply["reply"],
                model="Qwen2.5-7B (Local Local Inference)",
                explainable_weights=reply["weights"]
            )
            
    # Default fallback response
    default_text = f"I am the Qwen-2.5 local agent. I evaluated your prompt: '{chat_input.message}'. Operational recommendations: excavators EQX1001 and EQX1004 have the highest predicted utilization rate for mid-August. Telemetry alerts list 2 active equipment warnings. Ask me about 'rocky terrains' or 'my trust score'."
    
    return ChatResponse(
        response=default_text,
        model="Qwen2.5-7B (Local Local Inference)",
        explainable_weights={"default_advisory_index": 0.5}
    )

@router.get("/predict-demand")
async def predict_demand_forecast(
    region: str = Query("Los Angeles", description="Operational logistics region"),
    weeks_out: int = Query(4, description="Forecast horizon")
):
    # Mock XGBoost demand forecasts
    categories = ["Excavator", "Bulldozer", "Crane", "Grader"]
    forecasts = []
    
    for cat in categories:
        historical_avg = random.randint(40, 65)
        predicted_demand = historical_avg + random.randint(-15, 25)
        forecasts.append({
            "category": cat,
            "region": region,
            "historical_utilization": f"{historical_avg}%",
            "predicted_demand_utilization": f"{predicted_demand}%",
            "confidence_score": round(random.uniform(0.82, 0.95), 2),
            "recommendation": "Increase inventory reserves" if predicted_demand > 70 else "Maintain current distribution"
        })
        
    return {
        "model": "XGBoost demand regressor node",
        "horizon": f"{weeks_out} weeks",
        "predictions": forecasts,
        "timestamp": datetime.utcnow()
    }

@router.post("/anomaly")
async def detect_anomalies_summary(
    equipment_ids: List[str] = Query(..., description="List of equipment to analyze")
):
    # Mock Isolation Forest output
    reports = []
    for eq_id in equipment_ids:
        # Create random checks
        idle_anomaly = random.choice([True, False, False, False])
        fuel_theft_anomaly = random.choice([False, False, False, False, True]) if eq_id == "EQX1001" else False
        
        reports.append({
            "equipment_id": eq_id,
            "isolation_forest_score": round(random.uniform(-0.15, 0.25), 3),
            "anomaly_detected": idle_anomaly or fuel_theft_anomaly,
            "anomalies": [
                {"factor": "Excessive Idle time", "contribution": 0.85} if idle_anomaly else None,
                {"factor": "Abrupt fuel volume drop", "contribution": 0.92} if fuel_theft_anomaly else None
            ]
        })
    # Filter out None values
    for rep in reports:
        rep["anomalies"] = [a for a in rep["anomalies"] if a is not None]
        
    return {
        "model": "Isolation Forest (Unsupervised telemetry node)",
        "status": "Evaluated 7 logs",
        "results": reports
    }

@router.post("/predict-duration")
async def predict_rental_duration(
    equipment_type: str = Query(..., description="Excavator, Crane, Dozer"),
    project_type: str = Query(..., description="trenching, road grading, structural lift")
):
    # Mock CatBoost duration output
    est_days = 12 if equipment_type.lower() == "crane" else 8
    deviation = round(random.uniform(1.2, 3.4), 1)
    
    return {
        "model": "CatBoost Duration Regressor",
        "estimated_duration_days": est_days,
        "predicted_extension_variance_days": deviation,
        "recommended_contract_buffer_days": int(deviation) + 1,
        "factors": {
            "project_complexity": 0.72,
            "seasonal_weather_delay": 0.44
        }
    }
