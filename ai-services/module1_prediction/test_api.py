import sys
import os
from fastapi.testclient import TestClient

# Add current directory to path to import api
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from api import app, load_models

# Initialize client and trigger startup event to load models
client = TestClient(app)
load_models()

def test_all_endpoints():
    print("\n" + "="*50)
    print("RUNNING API ENDPOINT VERIFICATION TESTS")
    print("="*50)
    
    # 1. Test Demand Endpoint
    print("\n[1/3] Testing /predict-demand ...")
    demand_payload = {
        "Dealer_ID": "D001",
        "Type": "Loader",
        "Date": "2026-08-15"
    }
    response = client.post("/predict-demand", json=demand_payload)
    if response.status_code == 200:
        data = response.json()
        print("Success! Response:")
        print(f"  Predicted Demand: {data['predicted_demand']} units")
        print(f"  Dealer: {data['dealer_id']} | Type: {data['equipment_type']} | Date: {data['date']}")
    else:
        print(f"Failed with status code {response.status_code}: {response.text}")

    # 2. Test Maintenance Endpoint
    print("\n[2/3] Testing /predict-maintenance ...")
    maintenance_payload = {
        "Type": "Excavator",
        "Capacity_Tons": 25.0,
        "Engine_Hours_Per_Day": 6.5,
        "Idle_Hours_Per_Day": 1.5,
        "Total_Engine_Hours": 3000.0,
        "Fuel_Consumed_L_Day": 60.0,
        "Engine_Temp_C": 85.0,
        "Hydraulic_Pressure_PSI": 3500.0,
        "Vibration_Level_Hz": 11.5,
        "Health_Score": 92.0
    }
    response = client.post("/predict-maintenance", json=maintenance_payload)
    if response.status_code == 200:
        data = response.json()
        print("Success! Response:")
        print(f"  Predicted Maintenance Due: {data['predicted_maintenance_due_days']} days")
        print(f"  Risk Level: {data['risk_level']}")
        print(f"  Status Summary: {data['status_summary']}")
    else:
        print(f"Failed with status code {response.status_code}: {response.text}")

    # 3. Test Rental Duration Endpoint
    print("\n[3/3] Testing /predict-duration ...")
    duration_payload = {
        "Type": "Loader",
        "Capacity_Tons": 15.0,
        "Project_Type": "Mining",
        "Customer_ID": "C162",
        "Dealer_ID": "D004",
        "Daily_Rate_USD": 366.0,
        "Planned_Days": 58.0
    }
    response = client.post("/predict-duration", json=duration_payload)
    if response.status_code == 200:
        data = response.json()
        print("Success! Response:")
        print(f"  Predicted Duration: {data['predicted_duration_days']} days")
        print(f"  Deviation from Plan: {data['deviation_from_plan']} days")
    else:
        print(f"Failed with status code {response.status_code}: {response.text}")
        
    print("\n" + "="*50)
    print("VERIFICATION COMPLETED")
    print("="*50)

if __name__ == '__main__':
    test_all_endpoints()
