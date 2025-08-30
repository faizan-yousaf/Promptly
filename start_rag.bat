@echo off
echo Starting Promptly RAG System...
echo.
echo 1. Starting RAG API server...
start "RAG API Server" python rag_server.py
echo.
echo 2. Starting Next.js development server...
start "Next.js Dev Server" npm run dev
echo.
echo RAG system is starting up!
echo - RAG API: http://localhost:8000
echo - Next.js App: http://localhost:3000
echo - API Docs: http://localhost:8000/docs
echo.
pause
