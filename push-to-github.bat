@echo off
title The Cloud Kitchen - Push Backup to GitHub
cd /d "%~dp0"
echo ========================================================
echo   Pushing All Commits to GitHub: Cloud Kitchen Project
echo   Repository: https://github.com/gauravnobilian-art/Cloud-Kitchen-Project.git
echo ========================================================
echo.
git push -u origin main
echo.
if %errorlevel% equ 0 (
    echo ========================================================
    echo   [SUCCESS] Code successfully pushed to GitHub!
    echo ========================================================
) else (
    echo ========================================================
    echo   [NOTICE] If the repository does not exist on GitHub yet,
    echo   please create it first at:
    echo   https://github.com/new
    echo   Repository name: Cloud-Kitchen-Project
    echo   (Leave "Initialize this repository" UNCHECKED)
    echo ========================================================
)
echo.
pause
