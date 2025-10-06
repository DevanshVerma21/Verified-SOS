@echo off
echo ========================================
echo   VERIFIED SOS - Starting Dev Server
echo ========================================
echo.
cd /d "%~dp0"
echo Current directory: %CD%
echo.
echo Installing dependencies (if needed)...
call npm install
echo.
echo Starting Vite development server...
echo.
call npm run dev
