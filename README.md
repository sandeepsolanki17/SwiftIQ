# SwiftIQ

## AI-Powered Delivery Intelligence & Optimization Platform

SwiftIQ is a full-stack machine-learning platform for quick-commerce delivery operations. It predicts delivery ETA, evaluates demand and supply pressure, and optimizes rider–order allocation using a trained XGBoost model, a FastAPI backend, and a professional React dashboard.

---

## Live Demo

### Frontend

https://swiftiq-web.onrender.com

### Backend API

https://swiftiq-api.onrender.com

### API Health Check

https://swiftiq-api.onrender.com/api/health

### API Documentation

https://swiftiq-api.onrender.com/docs

The React frontend is connected to the deployed FastAPI backend and uses the production API for ETA prediction, surge intelligence, analytics, metadata, and rider optimization.

---

## Overview

Quick-commerce platforms operate under strict delivery-time expectations. Delivery performance can change rapidly because of traffic, weather, order density, rider availability, distance, time of day, and other operational conditions.

SwiftIQ combines machine learning, analytics, and optimization into one operational dashboard.

The platform helps users:

- Predict delivery ETA
- Identify delivery risk
- Estimate demand/supply pressure
- Understand major prediction drivers
- Optimize rider–order allocation
- Analyze historical delivery performance
- Explore model features and methodology

---

## Key Features

| Feature | Description |
|---------|-------------|
| ETA Prediction | XGBoost model predicts delivery time using 24 engineered features |
| Surge Intelligence | Calculates a bounded demand/supply pressure signal from 1.00× to 2.50× |
| Rider Optimizer | Compares optimized rider allocation against a naive FCFS strategy |
| Analytics | Provides delivery analytics by city, weather, and hour |
| Model Insights | Displays model architecture, features, methodology, and evaluation metrics |
| Explainable Drivers | Shows important operational factors influencing individual predictions |
| Production API | FastAPI REST API for health, metadata, analytics, prediction, and optimization |
| React Dashboard | Professional interactive interface for the complete ML system |
| Responsive UI | Dashboard designed for desktop and responsive layouts |
| Docker Support | Complete Docker Compose setup for local full-stack execution |

---

# Architecture

```text
                         SwiftIQ
                            │
             ┌──────────────┴──────────────┐
             │                             │
        React Frontend                FastAPI Backend
        React + Vite                  Python + Uvicorn
             │                             │
             │                             │
             └──────────────┬──────────────┘
                            │
                     ML Inference Layer
                            │
                         XGBoost
                            │
                      24 Features
                            │
                     Delivery Dataset
                      124,013 Orders
