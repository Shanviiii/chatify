@echo off
echo ==========================================
echo   CHATIFY - Starting Backend Server
echo ==========================================
echo.
echo Make sure MongoDB is running on port 27017
echo.
cd /d "%~dp0server"
echo Installing server dependencies...
call npm install
echo.
echo Starting server on http://localhost:5000
echo.
node index.js
pause
