# SwiftIQ — Machine Learning Engine

The machine-learning layer behind SwiftIQ, covering ETA prediction, feature engineering, evaluation, and dispatch optimization.
companies (Blinkit / Zepto / Instamart-style). Builds an end-to-end system that
predicts delivery ETA, explains what drives delay, converts that into a surge pricing
signal, and shows a rider-allocation optimizer that acts on it.

## Problem Statement

Quick-commerce promises 10–20 minute delivery. Two things break that promise:
**underestimated ETAs** (bad customer experience, SLA penalties) and **unmanaged
demand-supply imbalance** during peak hours (lunch/dinner rushes, festivals, bad
weather) that leaves too many orders chasing too few riders in a zone.

This project treats those as one connected problem: predict ETA accurately →
understand *why* delay happens → turn that into a surge signal *and* a dispatch
decision that actually reduces delay, not just prices around it.

## Dataset

`data/generate_data.py` simulates a **92-day, 4-city dark-store network**
(Ahmedabad, Bengaluru, Delhi, Mumbai) — **~124,000 orders**. A synthetic dataset was
used deliberately: public Swiggy/Zomato/Blinkit ETA datasets on Kaggle don't include
per-order rider-availability or live zone-density fields, which are required for the
surge and optimization layers. The generator encodes realistic, non-linear structure
(congestion compounds with distance, rain hits congested zones harder, demand
pressure accelerates past a threshold, ~3% long-tail outliers from rider
breakdowns/wrong addresses) rather than a purely additive/linear signal — so the
gradient boosting model has genuine non-linear patterns to learn, and the linear
baseline has a fair but limited fight.

**Features:** order timestamp, city, distance to customer, rider availability,
weather condition, traffic proxy, order density in a 2km radius, day-of-week,
festival/holiday flag, zone's historical average delivery time, hour of day.
**Target:** actual delivery time (minutes).

## Approach

1. **EDA** — delivery time by city, hour-of-day demand/delay curves, order-density
   vs. delay relationship, weather/festival effects.
2. **Feature engineering** — `supply_demand_ratio` (orders per available rider,
   motivated directly by the EDA), cyclical hour encoding, one-hot categoricals.
   Time-aware train/test split (train on first ~75 days, test on the last ~17) to
   avoid leaking correlated same-day demand patterns across the split.
3. **Modeling** — Linear Regression baseline vs. XGBoost, evaluated on RMSE, MAE, and
   the business metric **% of orders predicted within ±3 minutes of actual**.
4. **Explainability** — SHAP to identify and rank delay drivers.
5. **Surge layer** — a bounded, dampened multiplier driven by predicted demand-supply
   imbalance, with rule-based floors to avoid volatile pricing.
6. **Optimization layer** — a PuLP linear-assignment model that allocates riders to
   pending orders to minimize total delivery time, benchmarked against a naive
   nearest-rider-first dispatch baseline across 30 randomized zone snapshots.

## Key Results

| Metric | Value |
|---|---|
| XGBoost MAE | **2.21 min** |
| Orders predicted within ±3 min of actual | **85.9%** (vs. 83.2% for linear baseline) |
| Current late-delivery rate (>25 min SLA) | 28.9% |
| Late-delivery rate after optimizer applied to flagged high-risk orders | **18.9%** |
| **Relative reduction in late-delivery rate** | **34.6%** |
| Avg. delay reduction, LP-optimized dispatch vs. naive nearest-rider | **9.9%** (±4.2%, across 30 batches) |

**SHAP found that delay is primarily a supply-demand imbalance problem** (distance
and `supply_demand_ratio` dominate importance, ahead of raw order density) — which is
the finding that justifies building the surge and optimization layers instead of
stopping at ETA prediction.

## Repository Structure

```
delivery_surge_project/
├── data/
│   ├── generate_data.py          # synthetic dataset generator
│   └── delivery_data.csv         # generated dataset (124K rows)
├── notebook/
│   ├── build_notebook.py         # builds the notebook programmatically (source of truth)
│   └── delivery_eta_surge_prediction.ipynb   # executed notebook: EDA → modeling → SHAP → surge → optimization
├── app/
│   ├── train_and_save.py         # trains + persists the production XGBoost model
│   ├── app.py                    # Streamlit app
│   └── model_artifacts/          # saved model + feature config (generated)
├── requirements.txt
└── README.md
```

## How to Run

```bash
pip install -r requirements.txt

# 1. Generate the dataset
cd data && python generate_data.py && cd ..

# 2. (Optional) Re-run the notebook end-to-end
cd notebook
jupyter nbconvert --to notebook --execute --inplace delivery_eta_surge_prediction.ipynb
cd ..

# 3. Train and save the model used by the app
cd app
python train_and_save.py

# 4. Launch the Streamlit app
streamlit run app.py
```

The Streamlit app takes order inputs (city, distance, hour, weather, traffic, order
density, rider availability, zone history) and returns the **predicted ETA**, the
**surge multiplier**, the **supply/demand ratio**, and an operational recommendation
(e.g., trigger rider incentive vs. proactive customer notice).

## Limitations & Next Steps

- Distances are straight-line, not real road-network routing — a production version
  would use actual rider GPS trajectories and a routing API.
- The optimizer solves a single-batch snapshot; a production dispatch system needs
  **online/streaming re-optimization** as new orders arrive mid-batch.
- The surge multiplier's effect on rider supply elasticity is assumed, not measured —
  would need an A/B test against a control group to validate that surge actually
  pulls in more riders rather than just changing price.
- Data is synthetic; the modeling pipeline (feature engineering, time-aware split,
  XGBoost + SHAP) is built to drop in a real ops dataset with minimal changes.
