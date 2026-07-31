"""
Master training script - trains all 3 models from caterpillar_6000_records.csv
Run from project root: python scripts/train_all_models.py
"""
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'ai-services', 'module1_prediction'))

print("=" * 60)
print("Training ALL AI Models from caterpillar_6000_records.csv")
print("=" * 60)

from models.xgboost_demand import train_demand_model
from models.xgboost_maintenance import train_maintenance_model
from models.catboost_duration import train_duration_model

print("\n[1/3] Training XGBoost Demand Forecasting Model...")
train_demand_model()

print("\n[2/3] Training XGBoost Predictive Maintenance Model...")
train_maintenance_model()

print("\n[3/3] Training CatBoost Rental Duration Model...")
train_duration_model()

print("\n" + "=" * 60)
print("ALL 3 MODELS TRAINED SUCCESSFULLY!")
print("Saved to: ai-services/module1_prediction/trained_models/")
print("=" * 60)
