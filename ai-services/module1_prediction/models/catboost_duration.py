import os
import pandas as pd
import numpy as np
from catboost import CatBoostRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score
import joblib

DATA_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../caterpillar_6000_records.csv'))
MODEL_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '../trained_models'))

def train_duration_model():
    print("Training Rental Duration Prediction model (CatBoost)...")
    if not os.path.exists(MODEL_DIR):
        os.makedirs(MODEL_DIR)

    # Load data
    df = pd.read_csv(DATA_PATH)
    
    # Process features
    cols = ['Type', 'Capacity_Tons', 'Project_Type', 'Customer_ID', 'Dealer_ID', 'Daily_Rate_USD', 'Planned_Days', 'Actual_Rental_Days']
    train_df = df[cols].dropna()
    
    # Fill categorical NAs with 'Unknown'
    cat_features = ['Type', 'Project_Type', 'Customer_ID', 'Dealer_ID']
    for col in cat_features:
        train_df[col] = train_df[col].astype(str).fillna('Unknown')
        
    X = train_df.drop('Actual_Rental_Days', axis=1)
    y = train_df['Actual_Rental_Days']
    
    # Get categorical features indices
    cat_indices = [X.columns.get_loc(col) for col in cat_features]
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = CatBoostRegressor(
        iterations=300,
        learning_rate=0.08,
        depth=6,
        random_seed=42,
        verbose=50
    )
    
    model.fit(
        X_train, y_train,
        cat_features=cat_indices,
        eval_set=(X_test, y_test),
        use_best_model=True
    )
    
    # Evaluate
    preds = model.predict(X_test)
    rmse = np.sqrt(mean_squared_error(y_test, preds))
    r2 = r2_score(y_test, preds)
    print(f"Duration Model trained successfully! RMSE: {rmse:.4f}, R2: {r2:.4f}")
    
    # Save model natively
    model.save_model(os.path.join(MODEL_DIR, 'catboost_duration.cbm'))
    print("Model saved to", os.path.join(MODEL_DIR, 'catboost_duration.cbm'))

if __name__ == '__main__':
    train_duration_model()
