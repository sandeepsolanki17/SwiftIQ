@echo off
echo.
echo =====================================================
echo   SwiftIQ - Backend
echo   FastAPI + XGBoost ML Service
echo =====================================================
echo.
cd /d "%~dp0backend"

:: Create venv only if it doesn't already exist
if not exist ".venv\Scripts\python.exe" (
    echo [1/3] Creating Python virtual environment...
    python -m venv .venv
    if errorlevel 1 (
        echo ERROR: Failed to create venv. Make sure Python 3.10+ is installed.
        pause
        exit /b 1
    )
)

echo [2/3] Installing / verifying dependencies...
".venv\Scripts\python.exe" -m pip install -r requirements.txt --quiet
if errorlevel 1 (
    echo ERROR: pip install failed. Check your internet connection.
    pause
    exit /b 1
)

echo [3/3] Starting FastAPI on http://localhost:8000
echo       Press Ctrl+C to stop.
echo.
".venv\Scripts\python.exe" -m uvicorn app.main:app --reload --port 8000
