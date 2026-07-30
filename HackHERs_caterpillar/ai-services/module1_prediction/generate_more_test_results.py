# generate_more_test_results.py
"""
Extended testing script to generate a larger set of API responses for demand, maintenance, and duration predictions.
Outputs are saved to 'more_test_results.json' for easy inspection.
"""
import os
import random
import json
from fastapi.testclient import TestClient
import sys

# Ensure the module path includes the api and models
sys.path.append(os.path.abspath(os.path.dirname(__file__)))
from api import app, load_models

client = TestClient(app)
load_models()

# Sample value pools (extend as needed)
DEALER_IDS = ["D001", "D002", "D003", "D004", "D005"]
TYPES = ["Loader", "Excavator", "Bulldozer", "Crane"]
PROJECT_TYPES = ["Mining", "Construction", "Infrastructure", "Oil&Gas"]
CUSTOMER_IDS = ["C101", "C162", "C233", "C321", "C999"]

def random_date():
    year = random.choice([2025, 2026, 2027])
    month = random.randint(1, 12)
    day = random.randint(1, 28)
    return f"{year:04d}-{month:02d}-{day:02d}"

def random_float(min_val, max_val, precision=2):
    return round(random.uniform(min_val, max_val), precision)

def run_tests(num_cases: int = 100):
    results = {"demand": [], "maintenance": [], "duration": []}

    # Demand tests
    for _ in range(num_cases):
        payload = {
            "Dealer_ID": random.choice(DEALER_IDS),
            "Type": random.choice(TYPES),
            "Date": random_date()
        }
        resp = client.post("/predict-demand", json=payload)
        results["demand"].append({
            "payload": payload,
            "status": resp.status_code,
            "response": resp.json() if resp.status_code == 200 else resp.text
        })

    # Maintenance tests
    for _ in range(num_cases):
        payload = {
            "Type": random.choice(TYPES),
            "Capacity_Tons": random_float(5, 30),
            "Engine_Hours_Per_Day": random_float(4, 10),
            "Idle_Hours_Per_Day": random_float(0, 3),
            "Total_Engine_Hours": random_float(500, 5000),
            "Fuel_Consumed_L_Day": random_float(30, 80),
            "Engine_Temp_C": random_float(70, 100),
            "Hydraulic_Pressure_PSI": random_float(3000, 5000),
            "Vibration_Level_Hz": random_float(5, 20),
            "Health_Score": random_float(70, 100)
        }
        resp = client.post("/predict-maintenance", json=payload)
        results["maintenance"].append({
            "payload": payload,
            "status": resp.status_code,
            "response": resp.json() if resp.status_code == 200 else resp.text
        })

    # Duration tests
    for _ in range(num_cases):
        payload = {
            "Type": random.choice(TYPES),
            "Capacity_Tons": random_float(5, 30),
            "Project_Type": random.choice(PROJECT_TYPES),
            "Customer_ID": random.choice(CUSTOMER_IDS),
            "Dealer_ID": random.choice(DEALER_IDS),
            "Daily_Rate_USD": random_float(200, 500),
            "Planned_Days": random_float(30, 120)
        }
        resp = client.post("/predict-duration", json=payload)
        results["duration"].append({
            "payload": payload,
            "status": resp.status_code,
            "response": resp.json() if resp.status_code == 200 else resp.text
        })
    return results

if __name__ == "__main__":
    all_results = run_tests(num_cases=200)
    out_path = os.path.join(os.path.dirname(__file__), "more_test_results.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(all_results, f, indent=2)
    print(f"Generated {len(all_results['demand'])} demand, {len(all_results['maintenance'])} maintenance, and {len(all_results['duration'])} duration test cases.")
    print(f"Results saved to {out_path}")
