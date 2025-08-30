#!/bin/bash
echo "Starting Promptly RAG System..."

echo "1. Starting RAG API server..."
python rag_server.py &
RAG_PID=$!

echo "2. Starting Next.js development server..."
npm run dev &
NEXT_PID=$!

echo ""
echo "RAG system is starting up!"
echo "- RAG API: http://localhost:8000"
echo "- Next.js App: http://localhost:3000"
echo "- API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for user to stop
trap "kill $RAG_PID $NEXT_PID; exit" INT
wait
