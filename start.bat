@echo off
echo ==========================================
echo   Wealth Strategy Calculator Auto-Launch
echo ==========================================

if not exist node_modules (
    echo [1/3] node_modules not found. Installing dependencies...
    call npm install
) else (
    echo [1/3] Dependencies already installed.
)

echo [2/3] Starting development server...
start "" http://localhost:5173
echo [3/3] Opening browser at http://localhost:5173

npm run dev
