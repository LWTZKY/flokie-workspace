@echo off
cd /d "%USERPROFILE%\Desktop\Claude"

:: Only commit and push if there are actual changes
git status --porcelain | findstr . >nul
if %errorlevel%==0 (
    git add .
    git commit -m "End-of-day sync %date%"
    git push origin main
)