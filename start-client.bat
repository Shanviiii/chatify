@echo off
echo ==========================================
echo   CHATIFY - Starting React Frontend
echo ==========================================
echo.
cd /d "%~dp0client"
echo Installing client dependencies...
call npm install
echo.
echo Starting React app on http://localhost:3000
echo.
npm start
pause
