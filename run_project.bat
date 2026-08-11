@echo off
echo.
echo =====================================================
echo   SwiftIQ
echo   AI-Powered Delivery Intelligence & Optimization Platform
echo =====================================================
echo.
echo This script will start BOTH the backend and frontend
echo in separate Command Prompt windows.
echo.
echo Prerequisites:
echo   - Python 3.10 or newer (on PATH)
echo   - Node.js LTS (on PATH)
echo.
pause

:: Start backend in a new window
echo Starting FastAPI backend...
start "SwiftIQ Backend (port 8000)" cmd /k "cd /d ""%~dp0backend"" & if not exist "".venv\Scripts\python.exe"" python -m venv .venv & "".venv\Scripts\python.exe"" -m pip install -r requirements.txt --quiet & echo Backend ready on http://localhost:8000 & "".venv\Scripts\python.exe"" -m uvicorn app.main:app --reload --port 8000"

:: Give the backend 8 seconds to start before opening the browser via frontend
timeout /t 8 /nobreak >nul

:: Start frontend in another new window
echo Starting React frontend...
start "SwiftIQ Frontend (port 5173)" cmd /k "cd /d ""%~dp0frontend"" & npm install & npm run dev"

echo.
echo =====================================================
echo   Both servers are starting in new windows.
echo   Open: http://localhost:5173
echo =====================================================
echo.
