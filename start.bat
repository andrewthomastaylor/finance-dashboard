@echo off
setlocal enabledelayedexpansion

echo ==========================================
echo   Wealth Strategy Calculator Auto-Launch
echo ==========================================

where npm >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ERROR: npm is not installed or not in PATH.
    pause
    exit /b 1
)

if not exist node_modules (
    echo [1/3] node_modules not found. Installing dependencies...
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo ERROR: npm install failed.
        pause
        exit /b 1
    )
) else (
    echo [1/3] Dependencies already installed.
)

echo [2/3] Starting development server...
start "" http://localhost:5173
echo [3/3] Opening browser at http://localhost:5173

npm run dev
