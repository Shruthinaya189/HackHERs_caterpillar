from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

# ==========================================
# Telemetry & Anomaly Schemas
# ==========================================

class TelemetryData(BaseModel):
    equipment_id: str = Field(..., example="EQX1001")
    equipment_type: Optional[str] = Field("Excavator", example="Excavator")
    engine_hours_per_day: float = Field(..., example=6.5)
    idle_hours_per_day: float = Field(..., example=2.0)
    fuel_consumed_l_day: float = Field(..., example=65.0)
    engine_temp_c: float = Field(..., example=85.0)
    hydraulic_pressure_psi: float = Field(..., example=3800.0)
    vibration_level_hz: float = Field(..., example=10.5)
    health_score: float = Field(..., example=92.0)
    current_lat: float = Field(..., example=11.02)
    current_lon: float = Field(..., example=77.01)
    geofence_status: Optional[str] = Field("In-Bounds", example="In-Bounds")

class AnomalyDetectionRequest(BaseModel):
    telemetry: TelemetryData

class BatchAnomalyRequest(BaseModel):
    records: List[TelemetryData]

class AnomalyDetectionResponse(BaseModel):
    equipment_id: str
    is_anomaly: bool
    anomaly_score: float
    anomaly_type: str  # "Normal", "Overheating Risk", "High Idle", "Unauthorized Move", "Fuel Theft / High Stress"
    severity: str      # "Low", "Medium", "High", "Critical"
    description: str
    recommended_action: str
    confidence: float

# ==========================================
# Semantic Search Schemas
# ==========================================

class SemanticSearchRequest(BaseModel):
    query: str = Field(..., example="heavy duty loader for mining and earthmoving in rocky site")
    top_k: Optional[int] = Field(5, example=5)
    equipment_type: Optional[str] = Field(None, example="Loader")
    min_capacity: Optional[float] = Field(None, example=10.0)
    max_daily_rate: Optional[float] = Field(None, example=1000.0)

class SearchResultItem(BaseModel):
    equipment_id: str
    type: str
    capacity_tons: float
    project_type: str
    daily_rate_usd: float
    health_score: float
    relevance_score: float
    match_reason: str
    description: str

class SemanticSearchResponse(BaseModel):
    query: str
    total_matches: int
    results: List[SearchResultItem]

# ==========================================
# AI Assistant Schemas
# ==========================================

class ChatMessage(BaseModel):
    role: str = Field(..., example="user") # "user" or "assistant"
    content: str = Field(..., example="What equipment is best for a demolition project?")

class AIAssistantRequest(BaseModel):
    prompt: str = Field(..., example="Show me all equipment with overheating risk and recommend actions.")
    context: Optional[Dict[str, Any]] = None
    conversation_history: Optional[List[ChatMessage]] = []

class AIAssistantResponse(BaseModel):
    response: str
    model_used: str
    context_applied: bool
    quick_suggestions: List[str]
