@echo off
echo Starting Promptly RAG API...
echo ================================================

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    pause
    exit /b 1
)

REM Check if virtual environment exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install requirements if needed
echo Installing/updating requirements...
pip install -r requirements.txt

REM Start the RAG API
echo Starting RAG API server...
python start_rag_api.py

pause
