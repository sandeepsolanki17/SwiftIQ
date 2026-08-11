# SwiftIQ — Backend Dockerfile
# Build context is the PROJECT ROOT (set in docker-compose.yml context: .)
# This gives access to ml_project/ and backend/ from a single build context.

FROM python:3.12-slim

WORKDIR /app

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=8000

# System deps for scipy/numpy
RUN apt-get update && apt-get install -y --no-install-recommends gcc && rm -rf /var/lib/apt/lists/*

# Install Python deps (from backend/requirements.txt relative to project root)
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy FastAPI app
COPY backend/app/ ./app/

# Copy ML artifacts and dataset under WORKDIR (/app).
# ML_PROJECT_ROOT=/app is passed via docker-compose so main.py resolves:
#   ROOT = /app  →  ML = /app/ml_project
#   MODEL = /app/ml_project/app/model_artifacts/xgb_eta_model.joblib
#   DATA  = /app/ml_project/data/delivery_data.csv
COPY ml_project/app/model_artifacts/ ./ml_project/app/model_artifacts/
COPY ml_project/data/delivery_data.csv ./ml_project/data/delivery_data.csv

EXPOSE 8000

HEALTHCHECK --interval=15s --timeout=5s --start-period=60s --retries=5 \
    CMD-SHELL python -c "import os, urllib.request; urllib.request.urlopen('http://127.0.0.1:' + os.getenv('PORT', '8000') + '/api/health')"

CMD ["sh", "-c", "exec python -m uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
