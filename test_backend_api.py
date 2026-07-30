"""
Comprehensive Test Script for Module 2 FastAPI Backend
Tests all 6 REST API endpoints:
1. GET  /health
2. POST /detect-anomaly
3. POST /detect-anomaly/batch
4. GET  /anomaly-summary
5. POST /semantic-search
6. POST /ai-assistant (Ollama LLM)
"""
import sys
import os

# Add ai-services to python path
sys.path.insert(0, r"e:\HackHERs_caterpillar\ai-services")

from fastapi.testclient import TestClient
from module2_anomaly_search.api import app

client = TestClient(app)

print("=" * 70)
print("   MODULE 2 FASTAPI BACKEND — END-TO-END SUITE")
print("=" * 70)

passed = 0
failed = 0

def log_test(name, is_pass, details=""):
    global passed, failed
    if is_pass:
        passed += 1
        print(f"[PASS] {name} {details}")
    else:
        failed += 1
        print(f"[FAIL] {name} {details}")

# ----------------------------------------------------
# Test 1: GET /health
# ----------------------------------------------------
try:
    resp = client.get("/health")
    data = resp.json()
    is_ok = resp.status_code == 200 and data.get("status") == "healthy"
    log_test("GET /health", is_ok, f"-> Status: {data.get('status')}, Models Ready: {data.get('isolation_forest_ready')}")
except Exception as e:
    log_test("GET /health", False, f"-> Error: {e}")

# ----------------------------------------------------
# Test 2: POST /detect-anomaly (Single Telemetry)
# ----------------------------------------------------
try:
    payload = {
        "telemetry": {
            "equipment_id": "EQX1041",
            "engine_hours_per_day": 6.9,
            "idle_hours_per_day": 1.8,
            "fuel_consumed_l_day": 69.7,
            "engine_temp_c": 111.2,
            "hydraulic_pressure_psi": 3751.0,
            "vibration_level_hz": 20.8,
            "health_score": 56.0,
            "geofence_status": "In-Bounds",
            "current_lat": 11.02,
            "current_lon": 77.01
        }
    }
    resp = client.post("/detect-anomaly", json=payload)
    data = resp.json()
    is_ok = resp.status_code == 200 and data.get("is_anomaly") == True and data.get("anomaly_type") == "Overheating Risk"
    log_test("POST /detect-anomaly", is_ok, f"-> Type: {data.get('anomaly_type')}, Severity: {data.get('severity')}")
except Exception as e:
    log_test("POST /detect-anomaly", False, f"-> Error: {e}")

# ----------------------------------------------------
# Test 3: POST /detect-anomaly/batch (Batch Telemetry)
# ----------------------------------------------------
try:
    payload = {
        "records": [
            {
                "equipment_id": "EQX1001",
                "engine_hours_per_day": 6.5,
                "idle_hours_per_day": 1.5,
                "fuel_consumed_l_day": 58.0,
                "engine_temp_c": 82.0,
                "hydraulic_pressure_psi": 3800.0,
                "vibration_level_hz": 10.0,
                "health_score": 94.0,
                "geofence_status": "In-Bounds",
                "current_lat": 11.02,
                "current_lon": 77.01
            },
            {
                "equipment_id": "EQX1013",
                "engine_hours_per_day": 5.2,
                "idle_hours_per_day": 2.1,
                "fuel_consumed_l_day": 55.0,
                "engine_temp_c": 84.0,
                "hydraulic_pressure_psi": 3900.0,
                "vibration_level_hz": 9.5,
                "health_score": 91.0,
                "geofence_status": "Out-of-Bounds",
                "current_lat": 11.06,
                "current_lon": 77.08
            }
        ]
    }
    resp = client.post("/detect-anomaly/batch", json=payload)
    data = resp.json()
    is_ok = resp.status_code == 200 and len(data) == 2 and data[1].get("anomaly_type") == "Unauthorized Move"
    log_test("POST /detect-anomaly/batch", is_ok, f"-> Processed {len(data)} batch records cleanly")
except Exception as e:
    log_test("POST /detect-anomaly/batch", False, f"-> Error: {e}")

# ----------------------------------------------------
# Test 4: GET /anomaly-summary (Live Dataset Breakdown)
# ----------------------------------------------------
try:
    resp = client.get("/anomaly-summary")
    data = resp.json()
    is_ok = resp.status_code == 200 and data.get("total_records") == 6000 and len(data.get("recent_anomalies", [])) > 0
    log_test("GET /anomaly-summary", is_ok, f"-> Monitored Records: {data.get('total_records')}, Recent Anomalies: {len(data.get('recent_anomalies', []))}")
except Exception as e:
    log_test("GET /anomaly-summary", False, f"-> Error: {e}")

# ----------------------------------------------------
# Test 5: POST /semantic-search (Vector Search)
# ----------------------------------------------------
try:
    payload = {
        "query": "heavy excavator with high capacity for demolition",
        "top_k": 3,
        "equipment_type": "Excavator"
    }
    resp = client.post("/semantic-search", json=payload)
    data = resp.json()
    is_ok = resp.status_code == 200 and data.get("total_matches") == 3 and data["results"][0]["type"] == "Excavator"
    log_test("POST /semantic-search", is_ok, f"-> Matches: {data.get('total_matches')}, Top Match: [{data['results'][0]['equipment_id']}] {data['results'][0]['type']} (Score: {data['results'][0]['relevance_score']})")
except Exception as e:
    log_test("POST /semantic-search", False, f"-> Error: {e}")

# ----------------------------------------------------
# Test 6: POST /ai-assistant (Ollama LLM Copilot)
# ----------------------------------------------------
try:
    payload = {
        "prompt": "What preventive steps should I take if a bulldozer is logging high idle hours?",
        "conversation_history": []
    }
    resp = client.post("/ai-assistant", json=payload)
    data = resp.json()
    is_ok = resp.status_code == 200 and "response" in data and len(data["response"]) > 0
    log_test("POST /ai-assistant", is_ok, f"-> Engine Used: {data.get('model_used')}, Response Length: {len(data.get('response', ''))} chars")
except Exception as e:
    log_test("POST /ai-assistant", False, f"-> Error: {e}")

print("-" * 70)
print(f"  RESULTS: Passed: {passed}/{passed+failed} | Failed: {failed}/{passed+failed}")
print("=" * 70)
