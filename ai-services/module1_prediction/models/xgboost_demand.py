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

def train_demand_model():
    print("Training Demand Forecasting model...")
    if not os.path.exists(MODEL_DIR):
        os.makedirs(MODEL_DIR)

    # Load data
    df = pd.read_csv(DATA_PATH)
    
    # Parse checkout date
    df['Check_Out_Date'] = pd.to_datetime(df['Check_Out_Date'], format='mixed', dayfirst=False)
    
    # Get all unique dates, dealers, and types to build a complete grid (including zero demand)
    unique_dates = df['Check_Out_Date'].unique()
    unique_dealers = df['Dealer_ID'].unique()
    unique_types = df['Type'].unique()
    
    # Create cartesian product grid
    grid = pd.MultiIndex.from_product(
        [unique_dates, unique_dealers, unique_types],
        names=['Check_Out_Date', 'Dealer_ID', 'Type']
    ).to_frame().reset_index(drop=True)
    
    # Aggregate actual demand
    actual_demand = df.groupby(['Check_Out_Date', 'Dealer_ID', 'Type']).size().reset_index(name='Demand')
    
    # Merge grid with actual demand and fill NaNs with 0
    demand_df = pd.merge(grid, actual_demand, on=['Check_Out_Date', 'Dealer_ID', 'Type'], how='left')
    demand_df['Demand'] = demand_df['Demand'].fillna(0)
    
    # Extract temporal features
    demand_df['Month'] = demand_df['Check_Out_Date'].dt.month
    demand_df['Day'] = demand_df['Check_Out_Date'].dt.day
    demand_df['DayOfWeek'] = demand_df['Check_Out_Date'].dt.dayofweek
    demand_df['DayOfYear'] = demand_df['Check_Out_Date'].dt.dayofyear
    
    # Label encode categorical columns
    le_dealer = LabelEncoder()
    demand_df['Dealer_ID_Encoded'] = le_dealer.fit_transform(demand_df['Dealer_ID'])
    
    le_type = LabelEncoder()
    demand_df['Type_Encoded'] = le_type.fit_transform(demand_df['Type'])
    
    # Save encoders
    joblib.dump(le_dealer, os.path.join(MODEL_DIR, 'demand_le_dealer.pkl'))
    joblib.dump(le_type, os.path.join(MODEL_DIR, 'demand_le_type.pkl'))
    
    # Features and target (Log transform the target to handle skewed demand distribution)
    features = ['Dealer_ID_Encoded', 'Type_Encoded', 'Month', 'Day', 'DayOfWeek', 'DayOfYear']
    X = demand_df[features]
    y = np.log1p(demand_df['Demand'])
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Tune XGBoost parameters for better generalization
    model = xgb.XGBRegressor(
        n_estimators=300,
        learning_rate=0.03,
        max_depth=5,
        subsample=0.8,
        colsample_bytree=0.8,
        random_state=42
    )
    
    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=False
    )
    
    # Evaluate (invert log transform for evaluation metrics)
    preds = np.expm1(model.predict(X_test))
    y_test_orig = np.expm1(y_test)
    
    rmse = np.sqrt(mean_squared_error(y_test_orig, preds))
    r2 = r2_score(y_test_orig, preds)
    print(f"Demand Model trained successfully! RMSE: {rmse:.4f}, R2: {r2:.4f}")
    
    # Save model
    joblib.dump(model, os.path.join(MODEL_DIR, 'xgboost_demand.pkl'))
    print("Model saved to", os.path.join(MODEL_DIR, 'xgboost_demand.pkl'))

if __name__ == '__main__':
    train_demand_model()
