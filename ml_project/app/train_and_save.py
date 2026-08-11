"""
Trains the XGBoost ETA model on the full dataset and saves artifacts
(model, feature column order, category lists) for the Streamlit app to load.
Run this after data/generate_data.py.
"""
import json
import joblib
import numpy as np
import pandas as pd
import xgboost as xgb

RANDOM_STATE = 42

df = pd.read_csv('../data/delivery_data.csv', parse_dates=['order_timestamp'])

data = df.copy()
data['supply_demand_ratio'] = data['order_density_2km'] / data['rider_availability'].clip(lower=1)
data['hour_sin'] = np.sin(2 * np.pi * data['hour_of_day'] / 24)
data['hour_cos'] = np.cos(2 * np.pi * data['hour_of_day'] / 24)

CITY_LEVELS = sorted(df['city'].unique().tolist())
WEATHER_LEVELS = sorted(df['weather'].unique().tolist())
DOW_LEVELS = sorted(df['day_of_week'].unique().tolist())

data = pd.get_dummies(data, columns=['city', 'weather', 'day_of_week'], drop_first=True)

feature_cols = [c for c in data.columns if c not in
                ['order_id', 'order_timestamp', 'actual_delivery_time_min']]
target_col = 'actual_delivery_time_min'

X, y = data[feature_cols], data[target_col]

model = xgb.XGBRegressor(
    n_estimators=400, max_depth=6, learning_rate=0.05,
    subsample=0.85, colsample_bytree=0.85, reg_lambda=1.5,
    random_state=RANDOM_STATE, n_jobs=-1,
)
model.fit(X, y)

joblib.dump(model, 'model_artifacts/xgb_eta_model.joblib')
with open('model_artifacts/feature_config.json', 'w') as f:
    json.dump({
        'feature_cols': feature_cols,
        'city_levels': CITY_LEVELS,
        'weather_levels': WEATHER_LEVELS,
        'dow_levels': DOW_LEVELS,
        'city_dummy_prefix': 'city_',
        'weather_dummy_prefix': 'weather_',
        'dow_dummy_prefix': 'day_of_week_',
    }, f, indent=2)

print('Saved model + feature config to model_artifacts/')
print(f'{len(feature_cols)} features, {len(X)} training rows')
