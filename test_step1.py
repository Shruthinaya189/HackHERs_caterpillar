"""
Step 1: Isolation Forest Anomaly Detection Test
"""
import sys, os
sys.path.insert(0, r"e:\HackHERs_caterpillar\ai-services")

from module2_anomaly_search.models.isolation_forest import AnomalyDetector

print("=" * 65)
print("  STEP 1: Isolation Forest Anomaly Detection")
print("=" * 65)

d = AnomalyDetector()
print(f"  Model loaded: {d.model is not None}")
print(f"  Scaler loaded: {d.scaler is not None}")

cases = [
    ("NORMAL - Healthy Excavator", {
        "equipment_id": "EQX1001", "engine_hours_per_day": 6.5,
        "idle_hours_per_day": 1.5, "fuel_consumed_l_day": 58.0,
        "engine_temp_c": 82.0, "hydraulic_pressure_psi": 3800.0,
        "vibration_level_hz": 10.0, "health_score": 94.0,
        "geofence_status": "In-Bounds", "current_lat": 11.02, "current_lon": 77.01
    }),
    ("OVERHEATING - Engine 111.2C, Health 56%", {
        "equipment_id": "EQX1041", "engine_hours_per_day": 6.9,
        "idle_hours_per_day": 1.8, "fuel_consumed_l_day": 69.7,
        "engine_temp_c": 111.2, "hydraulic_pressure_psi": 3751.0,
        "vibration_level_hz": 20.8, "health_score": 56.0,
        "geofence_status": "In-Bounds", "current_lat": 11.02, "current_lon": 77.01
    }),
    ("GEOFENCE BREACH - Out of Bounds", {
        "equipment_id": "EQX1013", "engine_hours_per_day": 5.2,
        "idle_hours_per_day": 2.1, "fuel_consumed_l_day": 55.0,
        "engine_temp_c": 84.0, "hydraulic_pressure_psi": 3900.0,
        "vibration_level_hz": 9.5, "health_score": 91.0,
        "geofence_status": "Out-of-Bounds", "current_lat": 11.06, "current_lon": 77.08
    }),
    ("HIGH IDLE - 8.9 hrs idle/day", {
        "equipment_id": "EQX1002", "engine_hours_per_day": 1.8,
        "idle_hours_per_day": 8.9, "fuel_consumed_l_day": 21.3,
        "engine_temp_c": 78.9, "hydraulic_pressure_psi": 4112.0,
        "vibration_level_hz": 12.4, "health_score": 95.7,
        "geofence_status": "In-Bounds", "current_lat": 11.02, "current_lon": 77.01
    }),
]

for i, (name, data) in enumerate(cases, 1):
    r = d.predict(data)
    print(f"\n--- Test {i}: {name} ---")
    print(f"  Equipment:   {r['equipment_id']}")
    print(f"  Is Anomaly:  {r['is_anomaly']}")
    print(f"  Type:        {r['anomaly_type']}")
    print(f"  Severity:    {r['severity']}")
    print(f"  Score:       {r['anomaly_score']}")
    print(f"  Confidence:  {r['confidence']}")
    print(f"  Description: {r['description']}")
    print(f"  Action:      {r['recommended_action']}")

print(f"\n{'=' * 65}")
print("  STEP 1 COMPLETE")
print(f"{'=' * 65}")
