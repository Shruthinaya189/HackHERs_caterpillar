import os
import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_squared_error, r2_score
import joblib

DATA_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../caterpillar_6000_records.csv'))
MODEL_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '../trained_models'))

def train_maintenance_model():
    print("Training Predictive Maintenance model...")
    if not os.path.exists(MODEL_DIR):
        os.makedirs(MODEL_DIR)

    # Load data
    df = pd.read_csv(DATA_PATH)
    
    # Process features
    # Select columns of interest
    telemetry_cols = [
        'Type', 'Capacity_Tons', 'Engine_Hours_Per_Day', 'Idle_Hours_Per_Day',
        'Total_Engine_Hours', 'Fuel_Consumed_L_Day', 'Engine_Temp_C',
        'Hydraulic_Pressure_PSI', 'Vibration_Level_Hz', 'Health_Score'
    ]
    
    # Drop rows with missing values in these columns or target
    train_df = df[telemetry_cols + ['Maintenance_Due_Days']].dropna()
    
    # Encode 'Type'
    le_type = LabelEncoder()
    train_df['Type_Encoded'] = le_type.fit_transform(train_df['Type'])
    
    # Save encoders
    joblib.dump(le_type, os.path.join(MODEL_DIR, 'maintenance_le_type.pkl'))
    
    features = [
        'Type_Encoded', 'Capacity_Tons', 'Engine_Hours_Per_Day', 'Idle_Hours_Per_Day',
        'Total_Engine_Hours', 'Fuel_Consumed_L_Day', 'Engine_Temp_C',
        'Hydraulic_Pressure_PSI', 'Vibration_Level_Hz', 'Health_Score'
    ]
    
    X = train_df[features]
    y = train_df['Maintenance_Due_Days']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = xgb.XGBRegressor(
        n_estimators=200,
        learning_rate=0.05,
        max_depth=5,
        random_seed=42
    )
    model.fit(X_train, y_train)
    
    # Evaluate
    preds = model.predict(X_test)
    rmse = np.sqrt(mean_squared_error(y_test, preds))
    r2 = r2_score(y_test, preds)
    print(f"Maintenance Model trained successfully! RMSE: {rmse:.4f}, R2: {r2:.4f}")
    
    # Save model
    joblib.dump(model, os.path.join(MODEL_DIR, 'xgboost_maintenance.pkl'))
    print("Model saved to", os.path.join(MODEL_DIR, 'xgboost_maintenance.pkl'))

if __name__ == '__main__':
    train_maintenance_model()
