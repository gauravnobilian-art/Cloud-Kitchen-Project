@echo off
title The Cloud Kitchen - Production Server
cd /d "%~dp0"
echo ========================================================
echo   Starting The Cloud Kitchen Platform on http://localhost:3000
echo ========================================================
npm run start -- -p 3000
pause
