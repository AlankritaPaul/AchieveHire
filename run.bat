@echo off
title AchieveHire Voice Interview Platform
cd /d "%~dp0"
echo Starting AchieveHire...
where python >nul 2>nul
if %errorlevel%==0 (
    python -m streamlit run app.py
) else (
    py -m streamlit run app.py
)
pause
