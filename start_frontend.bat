@echo off
echo.
echo =====================================================
echo   SwiftIQ - Frontend
echo   React + Vite Development Server
echo =====================================================
echo.
cd /d "%~dp0frontend"

:: Check if node_modules exists
if not exist "node_modules" (
    echo [1/2] Installing Node.js packages...
    npm install
    if errorlevel 1 (
        echo ERROR: npm install failed. Make sure Node.js LTS is installed.
        echo        Download from: https://nodejs.org/
        pause
        exit /b 1
    )
)

echo [2/2] Starting Vite dev server on http://localhost:5173
echo       Press Ctrl+C to stop.
echo.
npm run dev
