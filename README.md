# SwiftIQ

## AI-Powered Delivery Intelligence & Optimization Platform

SwiftIQ is a full-stack machine-learning platform for quick-commerce delivery operations. It predicts delivery ETA, evaluates real-time surge pressure, and optimizes rider–order allocation — built on a trained XGBoost model, exposed through a FastAPI REST service, and visualized in a professional React dashboard.

---

## Problem Statement

Quick-commerce platforms promise deliveries in 10–30 minutes. Operators face two critical challenges:

1. **Unpredictable ETA** — weather, traffic, demand spikes, and rider availability create dynamic delivery conditions that static time estimates cannot capture.
2. **Demand/supply imbalance** — peak hours create more orders than available riders, causing cascading delays without proactive operational signals.

SwiftIQ gives operations teams the tools to **predict**, **analyze**, and **optimize** — in real time.

---

## Key Features

| Feature | Description |
|---------|-------------|
| 🕐 **ETA Prediction** | XGBoost model trained on 124,013 records predicts delivery time using 24 engineered features |
| ⚡ **Surge Intelligence** | Bounded demand/supply signal (1.00×–2.50×) with explainable formula |
| 🚚 **Rider Optimizer** | Hungarian algorithm vs FCFS baseline — real improvement percentage |
| 📊 **Analytics** | Live network analytics from the dataset by city, weather, and hour |
| 🧠 **Model Insights** | Feature contract, hyperparameters, eval metrics, data flow architecture |
| ℹ️ **About** | Full system documentation, pipeline, tech stack, and developer profile |

---

## Architecture

```
                     SwiftIQ
                        │
             ┌──────────┴──────────┐
             │                     │
        React UI               FastAPI
        (Vite 5)           (Uvicorn + Python)
             │                     │
             └──────────┬──────────┘
                        │
                 ML Inference
                        │
                    XGBoost
                 (24 features)
                        │
               Delivery Dataset
               (124,013 orders)

Docker:
  frontend   → nginx (port 80)
                 ├── serves React dist/
                 └── proxies /api/* → backend:8000
  backend    → uvicorn (port 8000, internal only)
```

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 5, Vanilla CSS |
| **Backend** | FastAPI 0.141, Uvicorn, Python 3.12 |
| **Machine Learning** | XGBoost 3.4, Scikit-learn 1.9 |
| **Data** | Pandas 3, NumPy 2.5 |
| **Optimization** | SciPy (`linear_sum_assignment`) |
| **Validation** | Pydantic v2 |
| **Containers** | Docker, Docker Compose, Nginx |
| **Version control** | Git, GitHub |

---

## Quick Start — Docker

```bash
git clone https://github.com/sandeepsolanki17/SwiftIQ.git
cd SwiftIQ
docker compose up --build
```

Then open: **http://localhost**

Stopping:
```bash
docker compose down
```

---

## Local Development

### Prerequisites

- Python 3.10+
- Node.js 18+ (LTS)

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Or double-click **`start_backend.bat`**

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Or double-click **`start_frontend.bat`**

Open: **http://localhost:5173**

---

## API Reference

Base URL: `http://localhost:8000/api` (local) or `/api` (Docker via nginx proxy)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Model + dataset health status |
| `GET` | `/api/metadata` | Feature lists, city/weather enumerations |
| `GET` | `/api/analytics` | Live aggregates from the delivery dataset |
| `POST` | `/api/predict` | ETA prediction from scenario inputs |
| `POST` | `/api/optimize` | Rider allocation optimization |

### POST /api/predict — Example

**Request:**
```json
{
  "city": "Mumbai",
  "weather": "Heavy Rain",
  "dow": "Friday",
  "distance_km": 3.2,
  "rider_availability": 6,
  "traffic_proxy": 1.4,
  "order_density_2km": 22,
  "is_weekend": false,
  "festival_flag": false,
  "hist_avg_delivery_time_zone": 20.5,
  "hour_of_day": 19
}
```

**Response:**
```json
{
  "eta_minutes": 59.96,
  "surge_multiplier": 2.28,
  "supply_demand_ratio": 3.67,
  "risk": "Critical",
  "recommendation": "Severe SLA risk. Prioritize rider incentives and proactive customer communication.",
  "drivers": [...],
  "features": {...}
}
```

---

## ML Methodology

### Dataset

**124,013 synthetic delivery orders** simulating dark-store operations across:
- **Cities:** Ahmedabad, Bengaluru, Delhi, Mumbai
- **Weather:** Clear, Cloudy, Light Rain, Heavy Rain, Extreme Heat
- **Time range:** All hours, including weekend and festival conditions

> The dataset is fully synthetic — generated with realistic operational distributions. No PII or commercially sensitive data.

### Feature Engineering

From raw inputs, a 24-feature production vector is constructed:

| Category | Features |
|----------|---------|
| Numeric | `distance_km`, `rider_availability`, `traffic_proxy`, `order_density_2km`, `is_weekend`, `festival_flag`, `hist_avg_delivery_time_zone`, `hour_of_day` |
| Derived | `supply_demand_ratio`, `hour_sin`, `hour_cos` |
| City (one-hot) | `city_Bengaluru`, `city_Delhi`, `city_Mumbai` |
| Weather (one-hot) | `weather_Cloudy`, `weather_Extreme Heat`, `weather_Heavy Rain`, `weather_Light Rain` |
| Day (one-hot) | `day_of_week_Monday`, ..., `day_of_week_Wednesday` |

### Model

**XGBoost Regressor**

```python
XGBRegressor(
    n_estimators=400,
    max_depth=6,
    learning_rate=0.05,
    subsample=0.85,
    colsample_bytree=0.85,
)
```

Why XGBoost: handles mixed feature types, robust to outliers, no feature scaling required, <1ms inference time.

### Surge Formula

```
surge = clip(
    1.0
    + sqrt(max(ratio - 3, 0)) × 0.28
    + max((ETA - 15) / 15, 0) × 0.35,
    1.0,
    2.5
)
```

**Bounded signal:** 1.0× (no pressure) → 2.5× (maximum surge)

### Dispatch Optimizer

`scipy.optimize.linear_sum_assignment` (Hungarian algorithm) vs naive FCFS.
Cost matrix: Euclidean distance × traffic factor + handling time.

---

## Model Evaluation

| Metric | Value |
|--------|-------|
| Mean Absolute Error (MAE) | 2.213 min |
| ±3 min accuracy | 85.9% |
| Late rate >25 min (dataset) | 23.43% |
| Dispatch optimization improvement | 15.86% (demo scenario) |

---

## Project Structure

```
SwiftIQ/
│
├── frontend/                    # React + Vite application
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/          # Icons.jsx, UI.jsx (shared components)
│   │   │   └── layout/          # Sidebar.jsx, Header.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ETAEngine.jsx
│   │   │   ├── SurgeIntelligence.jsx
│   │   │   ├── Optimizer.jsx
│   │   │   ├── Analytics.jsx
│   │   │   ├── ModelInsights.jsx
│   │   │   └── About.jsx
│   │   ├── services/
│   │   │   └── api.js           # All API calls
│   │   ├── styles/
│   │   │   └── index.css        # Complete design system
│   │   └── main.jsx             # App root + state management
│   ├── Dockerfile               # Multi-stage: Node build + Nginx
│   ├── nginx.conf               # SPA routing + API proxy
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/                     # FastAPI service
│   ├── app/
│   │   └── main.py              # All API endpoints + ML inference
│   ├── Dockerfile               # Python 3.12-slim
│   └── requirements.txt
│
├── ml_project/                  # ML pipeline (original, preserved)
│   ├── app/
│   │   ├── train_and_save.py    # Training script
│   │   └── model_artifacts/
│   │       ├── xgb_eta_model.joblib
│   │       └── feature_config.json
│   ├── data/
│   │   ├── delivery_data.csv    # 124,013-row dataset
│   │   └── generate_data.py
│   └── notebook/
│       └── delivery_eta_surge_prediction.ipynb
│
├── docker-compose.yml           # Orchestrates frontend + backend
├── .gitignore
├── .dockerignore
├── .env.example
├── start_backend.bat            # Local backend launcher
├── start_frontend.bat           # Local frontend launcher
└── README.md
```

---

## Verification Results

Validation performed before packaging:

```
Frontend Build:          PASS  (42 modules, 0 errors, 1.76s)
Backend Import:          PASS  (FastAPI + XGBoost loads cleanly)
API Smoke Tests:         PASS  (all 5 endpoints 200 OK)
Docker Build:            PASS  (backend + frontend images built)
Docker Runtime:          PASS  (both containers healthy)
E2E Browser Test:        Blocked by browser automation/CDP in the validation environment
Security Scan:           PASS  (no secrets, no personal paths)
Old Branding Scan:       PASS  (no old names in source)
```

---

## Live Demo

**Live Demo:** `YOUR_DEPLOYED_FRONTEND_URL_HERE`

Replace the placeholder above with the public frontend URL after deployment.

---

## Free Deployment (Render)

SwiftIQ can be deployed for free using two Render services: a **Static Site** for the React frontend and a **Web Service** for the FastAPI backend. Render currently supports both service types on its free tier; free backend services sleep after 15 minutes of inactivity, so the first request after an idle period can take about a minute to wake up.

### 1. Deploy the backend

Create a new **Web Service** from this GitHub repository. Choose **Docker** as the runtime and set:

- **Dockerfile Path:** `backend/Dockerfile`
- **Root Directory:** leave blank so the repository root is the Docker build context
- **Instance Type:** Free
- **Health Check Path:** `/api/health`

The backend Dockerfile listens on Render's `PORT` environment variable and defaults to port `8000` for local Docker Compose.

After deployment, copy the backend URL, for example:

```text
https://swiftiq-backend.onrender.com
```

### 2. Deploy the frontend

Create a new **Static Site** from the same repository. Set:

- **Root Directory:** `frontend`
- **Build Command:** `npm ci && npm run build`
- **Publish Directory:** `dist`

Add this environment variable before the build:

```text
VITE_API_URL=https://YOUR-BACKEND-URL.onrender.com/api
```

Replace the value with the real backend URL from step 1.

Render will provide a public frontend URL such as:

```text
https://swiftiq.onrender.com
```

Put that URL in the **Live Demo** placeholder above.

### 3. Important free-tier note

Render's free web service can spin down after 15 minutes without inbound traffic and then takes some time to wake up on the next request. The static React frontend remains available separately. This setup is suitable for demos, portfolios, and personal projects rather than latency-sensitive production workloads.

### 4. Local Docker remains available

The repository's Docker Compose setup continues to run the complete stack locally:

```bash
docker compose up --build
```

Open `http://localhost` after the containers start.

---

## Future Scope

- Real-time stream ingestion via WebSocket or Kafka
- SHAP explainability in the API response
- Geospatial heatmap with rider GPS telemetry
- A/B testing framework for surge policy variations
- Model drift monitoring and scheduled retraining
- Multi-city capacity planning module

---

## Limitations

- Dataset is synthetic — does not represent real production data
- Model does not capture road network geometry (uses straight-line distance proxy)
- Surge formula is deterministic; does not model customer price elasticity
- Optimizer uses Euclidean distance as a proxy for road travel time

---

## Developer

**Solanki Sandeep**

Designed and developed by Solanki Sandeep as an end-to-end machine-learning and web engineering system.

