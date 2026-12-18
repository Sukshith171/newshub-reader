@echo off
echo ========================================
echo   NewsHub Local Server Launcher
echo ========================================
echo.
echo Starting local server...
echo.
echo The app will open at: http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Python found
    echo [OK] Starting Python server...
    start http://localhost:8000
    python -m http.server 8000
) else (
    echo [ERROR] Python not found
    echo.
    echo Please install Python from: https://www.python.org/downloads/
    echo Or use Node.js: npx http-server
    pause
)
