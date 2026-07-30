import os
import joblib
import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "trained_models")
MODEL_PATH = os.path.join(MODEL_DIR, "isolation_forest.joblib")
SCALER_PATH = os.path.join(MODEL_DIR, "scaler.joblib")
DATASET_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "..", "caterpillar_6000_records.csv")

FEATURE_COLS = [
    'Engine_Hours_Per_Day',
    'Idle_Hours_Per_Day',
    'Fuel_Consumed_L_Day',
    'Engine_Temp_C',
    'Hydraulic_Pressure_PSI',
    'Vibration_Level_Hz',
    'Health_Score'
]

class AnomalyDetector:
    def __init__(self):
        self.model = None
        self.scaler = None
        self._initialize_or_load()

    def _initialize_or_load(self):
        os.makedirs(MODEL_DIR, exist_ok=True)
        if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
            try:
                self.model = joblib.load(MODEL_PATH)
                self.scaler = joblib.load(SCALER_PATH)
                print("[AnomalyDetector] Model and scaler loaded successfully from cache.")
                return
            except Exception as e:
                print(f"[AnomalyDetector] Failed to load cached model: {e}. Retraining...")
        
        self.train_and_save()

    def train_and_save(self):
        print("[AnomalyDetector] Training Isolation Forest model on caterpillar dataset...")
        if not os.path.exists(DATASET_PATH):
            print(f"[AnomalyDetector] Dataset not found at {DATASET_PATH}. Creating default dummy scaler/model.")
            # Fallback training data
            X_dummy = np.random.normal(loc=[5.7, 2.1, 60.0, 83.0, 3800.0, 10.7, 92.0], scale=[2.0, 1.5, 20.0, 8.0, 400.0, 4.0, 9.0], size=(1000, 7))
            self.scaler = StandardScaler().fit(X_dummy)
            X_scaled = self.scaler.transform(X_dummy)
            self.model = IsolationForest(contamination=0.15, random_state=42).fit(X_scaled)
        else:
            df = pd.read_csv(DATASET_PATH)
            X = df[FEATURE_COLS].dropna()
            self.scaler = StandardScaler().fit(X)
            X_scaled = self.scaler.transform(X)
            
            # Contamination set to ~15% matching actual dataset anomaly proportion (930 / 6000)
            self.model = IsolationForest(contamination=0.15, random_state=42, n_estimators=100)
            self.model.fit(X_scaled)

        joblib.dump(self.model, MODEL_PATH)
        joblib.dump(self.scaler, SCALER_PATH)
        print(f"[AnomalyDetector] Model saved to {MODEL_PATH}")

    def predict(self, telemetry_dict: dict) -> dict:
        """
        Takes telemetry input dictionary and returns detailed anomaly evaluation.
        """
        features = [
            telemetry_dict.get('engine_hours_per_day', 5.0),
            telemetry_dict.get('idle_hours_per_day', 2.0),
            telemetry_dict.get('fuel_consumed_l_day', 60.0),
            telemetry_dict.get('engine_temp_c', 83.0),
            telemetry_dict.get('hydraulic_pressure_psi', 3800.0),
            telemetry_dict.get('vibration_level_hz', 10.0),
            telemetry_dict.get('health_score', 92.0)
        ]

        X_input = np.array([features])
        X_scaled = self.scaler.transform(X_input)
        
        # Isolation forest score: lower score means more anomalous
        raw_score = float(self.model.decision_function(X_scaled)[0])
        is_iforest_anomaly = bool(self.model.predict(X_scaled)[0] == -1)

        # Calculate normalized anomaly score between 0.0 (Normal) and 1.0 (Critical)
        # raw_score typically ranges from +0.25 (very normal) to -0.25 (very anomalous)
        normalized_anomaly_score = round(float(np.clip((0.2 - raw_score) / 0.4, 0.0, 1.0)), 3)

        # Rule evaluation for anomaly category classification & severity assignment
        geofence = str(telemetry_dict.get('geofence_status', 'In-Bounds'))
        engine_temp = float(telemetry_dict.get('engine_temp_c', 83.0))
        idle_hours = float(telemetry_dict.get('idle_hours_per_day', 2.0))
        vibration = float(telemetry_dict.get('vibration_level_hz', 10.0))
        health = float(telemetry_dict.get('health_score', 92.0))
        fuel = float(telemetry_dict.get('fuel_consumed_l_day', 60.0))
        hours = max(float(telemetry_dict.get('engine_hours_per_day', 1.0)), 0.1)

        anomaly_type = "Normal"
        severity = "Low"
        description = "Equipment telemetry operating within normal parameters."
        recommended_action = "Routine operation. No action required."
        is_anomaly = is_iforest_anomaly

        if geofence.lower() == "out-of-bounds" or geofence.lower() == "out_of_bounds":
            is_anomaly = True
            anomaly_type = "Unauthorized Move"
            severity = "Critical"
            description = f"Geofence breach detected! Equipment position ({telemetry_dict.get('current_lat')}, {telemetry_dict.get('current_lon')}) is outside approved site boundary."
            recommended_action = "Contact site supervisor immediately and trigger remote GPS tracking lockdown."

        elif engine_temp >= 95.0 or (engine_temp >= 90.0 and health < 85.0):
            is_anomaly = True
            anomaly_type = "Overheating Risk"
            severity = "High" if engine_temp < 105.0 else "Critical"
            description = f"Engine coolant temperature spiked to {engine_temp}°C (threshold: 90°C) with health score at {health}%."
            recommended_action = "Shut down machine, inspect radiator fluid levels, and check hydraulic cooling fan belt."

        elif idle_hours >= 6.0 or (idle_hours / (hours + idle_hours)) > 0.5:
            is_anomaly = True
            anomaly_type = "High Idle"
            severity = "Medium"
            description = f"Excessive idle duration logged ({idle_hours} hrs/day idle out of {hours + idle_hours} total operating hrs)."
            recommended_action = "Issue operator alert to shut engine off during extended load wait times to save fuel and cut emissions."

        elif vibration >= 22.0 or (fuel / hours > 22.0 and health < 80.0):
            is_anomaly = True
            anomaly_type = "Fuel Theft / Stress"
            severity = "High"
            description = f"Abnormal fuel consumption rate ({round(fuel/hours, 1)} L/hr) combined with elevated vibration level ({vibration} Hz)."
            recommended_action = "Audit fuel tank logs for unauthorized siphoning and schedule mechanical vibration analysis."

        elif is_iforest_anomaly:
            anomaly_type = "Unusual Telemetry Pattern"
            severity = "Medium"
            description = f"Isolation Forest flagged statistical anomaly in combined telemetry parameters (Health: {health}%, Temp: {engine_temp}°C)."
            recommended_action = "Perform preventive technician diagnostic check during next shift break."

        confidence = round(min(0.95, 0.70 + normalized_anomaly_score * 0.25), 2) if is_anomaly else 0.95

        return {
            "equipment_id": telemetry_dict.get("equipment_id", "UNKNOWN"),
            "is_anomaly": is_anomaly,
            "anomaly_score": normalized_anomaly_score,
            "anomaly_type": anomaly_type,
            "severity": severity,
            "description": description,
            "recommended_action": recommended_action,
            "confidence": confidence
        }

if __name__ == "__main__":
    detector = AnomalyDetector()
    test_sample = {
        "equipment_id": "EQX1041",
        "engine_hours_per_day": 6.9,
        "idle_hours_per_day": 1.8,
        "fuel_consumed_l_day": 69.7,
        "engine_temp_c": 111.2,
        "hydraulic_pressure_psi": 3751.0,
        "vibration_level_hz": 20.8,
        "health_score": 56.0,
        "geofence_status": "In-Bounds",
        "current_lat": 11.0191,
        "current_lon": 77.0114
    }
    result = detector.predict(test_sample)
    print("Test Prediction Output:", result)
