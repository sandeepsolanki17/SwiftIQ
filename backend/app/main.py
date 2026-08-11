from __future__ import annotations
import json, math, os, sys
from pathlib import Path
from typing import Optional

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from scipy.optimize import linear_sum_assignment

root_env = os.environ.get("ML_PROJECT_ROOT")
ROOT = Path(root_env) if root_env else Path(__file__).resolve().parents[2]
ML = ROOT / "ml_project"
MODEL_PATH = ML / "app" / "model_artifacts" / "xgb_eta_model.joblib"
CONFIG_PATH = ML / "app" / "model_artifacts" / "feature_config.json"
DATA_PATH = ML / "data" / "delivery_data.csv"

app = FastAPI(
    title="SwiftIQ API",
    version="1.0.0",
    description="SwiftIQ — AI-Powered Delivery Intelligence & Optimization Platform. "
                "XGBoost ETA prediction, surge intelligence, and rider allocation optimization.",
)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=False, allow_methods=["*"], allow_headers=["*"])

model = None
config = None
df = None

@app.on_event("startup")
def load_artifacts():
    global model, config, df
    if not MODEL_PATH.exists() or not CONFIG_PATH.exists():
        raise RuntimeError(f"Model artifacts missing. Expected {MODEL_PATH}")
    model = joblib.load(MODEL_PATH)
    config = json.loads(CONFIG_PATH.read_text())
    if DATA_PATH.exists():
        df = pd.read_csv(DATA_PATH, parse_dates=["order_timestamp"])

class PredictionInput(BaseModel):
    city: str
    weather: str
    dow: str
    distance_km: float = Field(2.5, ge=0.2, le=8.0)
    rider_availability: int = Field(10, ge=1, le=40)
    traffic_proxy: float = Field(0.9, ge=0.2, le=2.2)
    order_density_2km: int = Field(8, ge=0, le=60)
    is_weekend: bool = False
    festival_flag: bool = False
    hist_avg_delivery_time_zone: float = Field(18.0, ge=8, le=45)
    hour_of_day: int = Field(13, ge=0, le=23)

class OptimizeInput(BaseModel):
    orders: int = Field(20, ge=2, le=100)
    riders: int = Field(12, ge=1, le=100)
    avg_distance_km: float = Field(2.5, ge=0.2, le=8)
    traffic_proxy: float = Field(0.9, ge=0.2, le=2.2)
    rider_availability: int = Field(10, ge=1, le=40)
    order_density_2km: int = Field(8, ge=0, le=60)
    seed: int = Field(42, ge=0, le=99999)

def compute_surge_multiplier(ratio, predicted_delay_min, base_delay_min=15.0, min_mult=1.0, max_mult=2.5):
    ratio_component = 0.0 if ratio <= 3.0 else np.sqrt(max(ratio - 3.0, 0)) * 0.28
    delay_component = max((predicted_delay_min - base_delay_min) / base_delay_min, 0) * 0.35
    return float(np.clip(1.0 + ratio_component + delay_component, min_mult, max_mult))

def build_feature_row(x: PredictionInput):
    city_levels = config["city_levels"]
    weather_levels = config["weather_levels"]
    dow_levels = config["dow_levels"]
    row = {
        "distance_km": x.distance_km, "rider_availability": x.rider_availability,
        "traffic_proxy": x.traffic_proxy, "order_density_2km": x.order_density_2km,
        "is_weekend": int(x.is_weekend), "festival_flag": int(x.festival_flag),
        "hist_avg_delivery_time_zone": x.hist_avg_delivery_time_zone, "hour_of_day": x.hour_of_day,
        "supply_demand_ratio": x.order_density_2km / max(x.rider_availability, 1),
        "hour_sin": np.sin(2*np.pi*x.hour_of_day/24), "hour_cos": np.cos(2*np.pi*x.hour_of_day/24)
    }
    for c in city_levels[1:]: row[f"city_{c}"] = int(x.city == c)
    for w in weather_levels[1:]: row[f"weather_{w}"] = int(x.weather == w)
    for d in dow_levels[1:]: row[f"day_of_week_{d}"] = int(x.dow == d)
    return pd.DataFrame([{col: row.get(col, 0) for col in config["feature_cols"]}])[config["feature_cols"]]

def risk_label(eta, surge, ratio):
    if eta > 30 or surge >= 2.0: return "Critical"
    if eta > 25 or surge >= 1.5 or ratio > 5: return "High"
    if eta > 20 or surge > 1.15 or ratio > 3: return "Elevated"
    return "Normal"

def recommendation(eta, surge, ratio):
    if eta > 30: return "Severe SLA risk. Prioritize rider incentives and proactive customer communication."
    if eta > 25: return "High SLA risk. Increase rider availability in this zone and monitor the queue closely."
    if surge >= 1.5: return "Demand is materially above supply. Use a controlled incentive/surge to rebalance rider capacity."
    if ratio > 3: return "Demand pressure is elevated. Consider targeted rider repositioning before the queue grows."
    return "Operations are within the normal range; standard dispatch policy is appropriate."

@app.get("/api/health")
def health():
    return {"status":"ok", "model_loaded": model is not None, "dataset_loaded": df is not None, "features": len(config["feature_cols"]) if config else 0}

@app.get("/api/metadata")
def metadata():
    return {"cities":config["city_levels"], "weather":config["weather_levels"], "days":config["dow_levels"], "features":config["feature_cols"], "dataset_rows":int(len(df)) if df is not None else 0}

@app.get("/api/analytics")
def analytics():
    if df is None: raise HTTPException(503, "Dataset unavailable")
    return {
        "orders": int(len(df)),
        "avg_eta": round(float(df.actual_delivery_time_min.mean()),2),
        "median_eta": round(float(df.actual_delivery_time_min.median()),2),
        "late_rate": round(float((df.actual_delivery_time_min>25).mean()*100),2),
        "avg_distance": round(float(df.distance_km.mean()),2),
        "cities": df.groupby("city").agg(orders=("order_id","count"), avg_eta=("actual_delivery_time_min","mean")).round(2).reset_index().to_dict(orient="records"),
        "weather": df.groupby("weather").agg(orders=("order_id","count"), avg_eta=("actual_delivery_time_min","mean")).round(2).reset_index().to_dict(orient="records"),
        "hourly": df.groupby("hour_of_day").agg(avg_eta=("actual_delivery_time_min","mean"), orders=("order_id","count")).round(2).reset_index().to_dict(orient="records")
    }

@app.post("/api/predict")
def predict(x: PredictionInput):
    if model is None: raise HTTPException(503, "Model not loaded")
    if x.city not in config["city_levels"] or x.weather not in config["weather_levels"] or x.dow not in config["dow_levels"]:
        raise HTTPException(400, "Invalid categorical input")
    X = build_feature_row(x)
    eta = max(0.0, float(model.predict(X)[0]))
    ratio = x.order_density_2km / max(x.rider_availability, 1)
    surge = compute_surge_multiplier(ratio, eta)
    risk = risk_label(eta, surge, ratio)
    drivers = [
        {"name":"Distance", "value":f"{x.distance_km:.1f} km", "score":min(100, x.distance_km/8*100)},
        {"name":"Demand pressure", "value":f"{ratio:.2f} orders/rider", "score":min(100, ratio/8*100)},
        {"name":"Traffic", "value":f"{x.traffic_proxy:.2f}", "score":min(100, x.traffic_proxy/2.2*100)},
        {"name":"Weather", "value":x.weather, "score":45 if x.weather.lower() in ["rain","storm"] else 15},
        {"name":"Festival", "value":"Yes" if x.festival_flag else "No", "score":70 if x.festival_flag else 5}
    ]
    return {"eta_minutes":round(eta,2), "surge_multiplier":round(surge,2), "supply_demand_ratio":round(ratio,2), "risk":risk, "recommendation":recommendation(eta,surge,ratio), "drivers":drivers, "features":X.iloc[0].to_dict()}

@app.post("/api/optimize")
def optimize(x: OptimizeInput):
    # Same simplified zone-snapshot framing as the original notebook:
    # orders/riders are placed on a 5km x 5km grid and travel time is derived
    # from Euclidean distance plus a small handling component.
    rng = np.random.default_rng(x.seed)
    n_orders, n_riders = x.orders, x.riders
    order_coords = rng.uniform(0, 5, size=(n_orders, 2))
    rider_coords = rng.uniform(0, 5, size=(n_riders, 2))
    dist = np.linalg.norm(order_coords[:, None, :] - rider_coords[None, :, :], axis=2)
    traffic_factor = 1.0 + max(0.0, x.traffic_proxy - 0.8) * 0.18
    time_matrix = dist * 3.0 * traffic_factor + rng.normal(2, 0.5, size=dist.shape)
    time_matrix = np.clip(time_matrix, 1, None)

    # Naive FCFS nearest-available dispatch with the same 8-minute wait penalty.
    assigned = set(); naive_total = 0.0
    for o in range(n_orders):
        available = [r for r in range(n_riders) if r not in assigned]
        if not available:
            best_r = int(np.argmin(time_matrix[o]))
            naive_total += time_matrix[o, best_r] + 8.0
        else:
            vals = time_matrix[o, available]
            best_r = available[int(np.argmin(vals))]
            assigned.add(best_r)
            naive_total += time_matrix[o, best_r]

    # Optimal one-to-one assignment for the currently available riders.
    rows, cols = linear_sum_assignment(time_matrix)
    optimized_total = float(time_matrix[rows, cols].sum())
    if n_orders > n_riders:
        # Unassigned orders receive the same wait treatment used by the notebook.
        unassigned = n_orders - len(rows)
        optimized_total += float(np.min(time_matrix, axis=1).sum() * 0)  # keep numeric path explicit
        # Match notebook behavior: each unassigned order incurs fastest rider travel + 8 min.
        assigned_orders = set(rows.tolist())
        for o in range(n_orders):
            if o not in assigned_orders:
                optimized_total += float(np.min(time_matrix[o]) + 8.0)

    reduction = max(0.0, (naive_total - optimized_total) / max(naive_total, 1e-9) * 100)
    return {
        "orders": n_orders, "riders": n_riders,
        "optimized_total_minutes": round(optimized_total, 2),
        "naive_total_minutes": round(naive_total, 2),
        "improvement_pct": round(reduction, 2),
        "assignments": len(rows),
        "message": "One-to-one assignment optimization with the same wait-penalty framing used in the original notebook."
    }
