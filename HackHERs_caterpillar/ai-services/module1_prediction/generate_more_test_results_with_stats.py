# generate_more_test_results_with_stats.py
"""
Extended test script that:
1. Generates a large batch of API calls for demand, maintenance, and duration.
2. Stores raw responses in `more_test_results.json`.
3. Computes summary statistics (including average deviation) and stores them in `test_stats.json`.
"""
import os
import random
import json
import sys
from fastapi.testclient import TestClient

# Add the current directory to the Python path so we can import the FastAPI app
sys.path.append(os.path.abspath(os.path.dirname(__file__)))
from api import app, load_models

client = TestClient(app)
load_models()

# Value pools for random payload generation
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

def run_tests(num_cases: int = 200):
    """Execute the three API endpoints `num_cases` times each and collect results."""
    results = {"demand": [], "maintenance": [], "duration": []}

    # Demand endpoint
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

    # Maintenance endpoint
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

    # Duration endpoint (includes deviation)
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

def compute_statistics(results):
    """Calculate average metrics for the successful responses."""
    stats = {}
    # Demand
    demand_vals = [r["response"]["predicted_demand"] for r in results["demand"] if r["status"] == 200]
    stats["demand_avg"] = sum(demand_vals) / len(demand_vals) if demand_vals else None
    # Maintenance
    maint_vals = [r["response"]["predicted_maintenance_due_days"] for r in results["maintenance"] if r["status"] == 200]
    stats["maintenance_avg_days"] = sum(maint_vals) / len(maint_vals) if maint_vals else None
    # Duration & deviation
    dur_vals = [r["response"]["predicted_duration_days"] for r in results["duration"] if r["status"] == 200]
    dev_vals = [r["response"]["deviation_from_plan"] for r in results["duration"] if r["status"] == 200]
    stats["duration_avg_days"] = sum(dur_vals) / len(dur_vals) if dur_vals else None
    stats["deviation_avg"] = sum(dev_vals) / len(dev_vals) if dev_vals else None
    return stats

if __name__ == "__main__":
    all_results = run_tests(num_cases=200)
    # Save raw results
    results_path = os.path.join(os.path.dirname(__file__), "more_test_results.json")
    with open(results_path, "w", encoding="utf-8") as f:
        json.dump(all_results, f, indent=2)
    # Compute and save statistics
    stats = compute_statistics(all_results)
    stats_path = os.path.join(os.path.dirname(__file__), "test_stats.json")
    with open(stats_path, "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2)
    print(f"Generated {len(all_results['demand'])} demand, {len(all_results['maintenance'])} maintenance, and {len(all_results['duration'])} duration cases.")
    print(f"Results saved to {results_path}")
    print("Summary statistics saved to", stats_path)
    print("Stats:", stats)
