import os
import pandas as pd
import numpy as np
import joblib
from catboost import CatBoostRegressor
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from datetime import datetime

app = FastAPI(
    title="Caterpillar Rental Platform - Prediction & Intelligence API",
    description="Serving endpoints for Demand Forecasting, Predictive Maintenance, and Rental Duration Prediction.",
    version="1.0.0"
)

MODEL_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), 'trained_models'))

# Global model & encoder holders
models = {}

@app.on_event("startup")
def load_models():
    print("Loading models and encoders from", MODEL_DIR)
    
    # Load Demand model & encoders
    try:
        models['demand'] = joblib.load(os.path.join(MODEL_DIR, 'xgboost_demand.pkl'))
        models['demand_le_dealer'] = joblib.load(os.path.join(MODEL_DIR, 'demand_le_dealer.pkl'))
        models['demand_le_type'] = joblib.load(os.path.join(MODEL_DIR, 'demand_le_type.pkl'))
        print("Demand models loaded successfully.")
    except Exception as e:
        print(f"Error loading Demand models: {e}")
        
    # Load Maintenance model & encoders
    try:
        models['maintenance'] = joblib.load(os.path.join(MODEL_DIR, 'xgboost_maintenance.pkl'))
        models['maintenance_le_type'] = joblib.load(os.path.join(MODEL_DIR, 'maintenance_le_type.pkl'))
        print("Maintenance models loaded successfully.")
    except Exception as e:
        print(f"Error loading Maintenance models: {e}")
        
    # Load CatBoost Duration model
    try:
        models['duration'] = CatBoostRegressor()
        models['duration'].load_model(os.path.join(MODEL_DIR, 'catboost_duration.cbm'))
        print("Duration model loaded successfully.")
    except Exception as e:
        print(f"Error loading Duration model: {e}")

# Helper for handling unseen classes in LabelEncoder
def safe_transform(encoder, val, default_val=0):
    try:
        if val in encoder.classes_:
            return int(encoder.transform([val])[0])
        else:
            # Fallback to closest/first class or default
            return default_val
    except Exception:
        return default_val


# --- DEMAND ENDPOINT ---
class DemandRequest(BaseModel):
    Dealer_ID: str = Field(..., example="D001")
    Type: str = Field(..., example="Loader")
    Date: str = Field(..., example="2026-08-15", description="Format: YYYY-MM-DD")

class DemandResponse(BaseModel):
    predicted_demand: float
    dealer_id: str
    equipment_type: str
    date: str

@app.post("/predict-demand", response_model=DemandResponse)
def predict_demand(payload: DemandRequest):
    if 'demand' not in models:
        raise HTTPException(status_code=500, detail="Demand model not loaded.")
        
    try:
        date_obj = datetime.strptime(payload.Date, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD.")
        
    # Process features
    month = date_obj.month
    day = date_obj.day
    dayofweek = date_obj.weekday()
    dayofyear = date_obj.timetuple().tm_yday
    
    dealer_encoded = safe_transform(models['demand_le_dealer'], payload.Dealer_ID)
    type_encoded = safe_transform(models['demand_le_type'], payload.Type)
    
    features = np.array([[dealer_encoded, type_encoded, month, day, dayofweek, dayofyear]])
    
    # Predict (invert log1p transformation used in training)
    pred_log = float(models['demand'].predict(features)[0])
    pred = float(np.expm1(pred_log))
    # Demand cannot be negative
    pred = max(0.0, pred)
    
    return DemandResponse(
        predicted_demand=round(pred, 2),
        dealer_id=payload.Dealer_ID,
        equipment_type=payload.Type,
        date=payload.Date
    )


# --- MAINTENANCE ENDPOINT ---
class MaintenanceRequest(BaseModel):
    Type: str = Field(..., example="Excavator")
    Capacity_Tons: float = Field(..., example=25.0)
    Engine_Hours_Per_Day: float = Field(..., example=6.5)
    Idle_Hours_Per_Day: float = Field(..., example=1.5)
    Total_Engine_Hours: float = Field(..., example=3000.0)
    Fuel_Consumed_L_Day: float = Field(..., example=60.0)
    Engine_Temp_C: float = Field(..., example=85.0)
    Hydraulic_Pressure_PSI: float = Field(..., example=3500.0)
    Vibration_Level_Hz: float = Field(..., example=11.5)
    Health_Score: float = Field(..., example=92.0)

class MaintenanceResponse(BaseModel):
    predicted_maintenance_due_days: float
    risk_level: str
    status_summary: str

@app.post("/predict-maintenance", response_model=MaintenanceResponse)
def predict_maintenance(payload: MaintenanceRequest):
    if 'maintenance' not in models:
        raise HTTPException(status_code=500, detail="Maintenance model not loaded.")
        
    type_encoded = safe_transform(models['maintenance_le_type'], payload.Type)
    
    features = np.array([[
        type_encoded,
        payload.Capacity_Tons,
        payload.Engine_Hours_Per_Day,
        payload.Idle_Hours_Per_Day,
        payload.Total_Engine_Hours,
        payload.Fuel_Consumed_L_Day,
        payload.Engine_Temp_C,
        payload.Hydraulic_Pressure_PSI,
        payload.Vibration_Level_Hz,
        payload.Health_Score
    ]])
    
    pred_days = float(models['maintenance'].predict(features)[0])
    pred_days = max(0.0, pred_days)
    
    # Determine risk level
    if pred_days <= 15:
        risk = "CRITICAL"
        summary = "Immediate maintenance required. Extremely high risk of failure."
    elif pred_days <= 30:
        risk = "HIGH"
        summary = "Schedule maintenance soon. Impending wear detected."
    elif pred_days <= 60:
        risk = "MEDIUM"
        summary = "Monitor operation. Standard scheduled service approaching."
    else:
        risk = "LOW"
        summary = "Machine operating normally within parameters."
        
    return MaintenanceResponse(
        predicted_maintenance_due_days=round(pred_days, 1),
        risk_level=risk,
        status_summary=summary
    )


# --- DURATION ENDPOINT ---
class DurationRequest(BaseModel):
    Type: str = Field(..., example="Loader")
    Capacity_Tons: float = Field(..., example=15.0)
    Project_Type: str = Field(..., example="Mining")
    Customer_ID: str = Field(..., example="C162")
    Dealer_ID: str = Field(..., example="D004")
    Daily_Rate_USD: float = Field(..., example=366.0)
    Planned_Days: float = Field(..., example=58.0)

class DurationResponse(BaseModel):
    predicted_duration_days: float
    deviation_from_plan: float

@app.post("/predict-duration", response_model=DurationResponse)
def predict_duration(payload: DurationRequest):
    if 'duration' not in models:
        raise HTTPException(status_code=500, detail="Duration model not loaded.")
        
    # Input df for CatBoost (expects same column names and types)
    input_df = pd.DataFrame([{
        'Type': payload.Type,
        'Capacity_Tons': payload.Capacity_Tons,
        'Project_Type': payload.Project_Type,
        'Customer_ID': payload.Customer_ID,
        'Dealer_ID': payload.Dealer_ID,
        'Daily_Rate_USD': payload.Daily_Rate_USD,
        'Planned_Days': payload.Planned_Days
    }])
    
    # Convert object columns to str to match model categories
    for col in ['Type', 'Project_Type', 'Customer_ID', 'Dealer_ID']:
        input_df[col] = input_df[col].astype(str)
        
    pred_days = float(models['duration'].predict(input_df)[0])
    pred_days = max(1.0, pred_days)
    
    deviation = pred_days - payload.Planned_Days
    
    return DurationResponse(
        predicted_duration_days=round(pred_days, 1),
        deviation_from_plan=round(deviation, 1)
    )

if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
