# Start Promptly RAG System
Write-Host "Starting Promptly RAG System..." -ForegroundColor Green
Write-Host ""

Write-Host "1. Starting RAG API server..." -ForegroundColor Yellow
Start-Process python -ArgumentList "rag_server.py" -WindowStyle Normal

Write-Host "2. Starting Next.js development server..." -ForegroundColor Yellow
Start-Process npm -ArgumentList "run dev" -WindowStyle Normal

Write-Host ""
Write-Host "RAG system is starting up!" -ForegroundColor Green
Write-Host "- RAG API: http://localhost:8000" -ForegroundColor Cyan
Write-Host "- Next.js App: http://localhost:3000" -ForegroundColor Cyan
Write-Host "- API Docs: http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to continue..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
