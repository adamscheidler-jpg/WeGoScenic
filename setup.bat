@echo off
echo ============================================
echo WeGoScenic Setup
echo ============================================
echo.

REM Check if .env.local exists
if exist .env.local (
    echo [OK] .env.local already exists
) else (
    echo Creating .env.local from template...
    copy .env.example .env.local >nul
    echo [!] Please edit .env.local and add your API keys:
    echo     - NPS_API_KEY
    echo     - NEXT_PUBLIC_MAPBOX_TOKEN
    echo     - OPENAI_API_KEY (optional)
    echo.
)

REM Check if node_modules exists
if exist node_modules (
    echo [OK] Dependencies already installed
) else (
    echo Installing dependencies...
    call npm install
)

echo.
echo ============================================
echo Setup complete!
echo ============================================
echo.
echo To start the development server:
echo   npm run dev
echo.
echo Then open http://localhost:3000 in your browser
echo.
pause
