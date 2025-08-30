#!/usr/bin/env python3
"""
FastAPI server for RAG system
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import os
import sys

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from rag_pipeline.rag_pipeline import run_rag_simple, run_rag_with_ai
from retriever import retrieve_relevant_docs

app = FastAPI(title="Promptly RAG API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class RAGQuery(BaseModel):
    query: str
    top_k: int = 3
    use_ai: bool = False
    provider: str = "groq"

class RAGResponse(BaseModel):
    response: str
    context: List[str]
    success: bool
    processing_time: float

@app.get("/")
async def root():
    return {"message": "Promptly RAG API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "rag-api"}

@app.post("/rag/query", response_model=RAGResponse)
async def rag_query(request: RAGQuery):
    """
    Process a RAG query
    """
    import time
    start_time = time.time()
    
    try:
        # Get relevant documents
        context_docs = retrieve_relevant_docs(request.query, request.top_k)
        
        if request.use_ai:
            # Use AI to generate response
            if request.provider == "gemini":
                response = await run_rag_with_ai(request.query, "gemini", request.top_k)
            else:
                response = await run_rag_with_ai(request.query, "groq", request.top_k)
        else:
            # Just return context for the frontend to use
            response = "Context retrieved successfully"
        
        processing_time = time.time() - start_time
        
        return RAGResponse(
            response=response,
            context=context_docs,
            success=True,
            processing_time=processing_time
        )
        
    except Exception as e:
        processing_time = time.time() - start_time
        return RAGResponse(
            response=f"Error: {str(e)}",
            context=[],
            success=False,
            processing_time=processing_time
        )

@app.get("/rag/context/{query}")
async def get_context(query: str, top_k: int = 3):
    """
    Get context for a query without AI processing
    """
    try:
        context_docs = retrieve_relevant_docs(query, top_k)
        return {
            "query": query,
            "context": context_docs,
            "count": len(context_docs),
            "success": True
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/rag/embed")
async def embed_documents():
    """
    Trigger document embedding
    """
    try:
        from embed import load_or_create_data, embed_documents
        
        # Load or create data
        data = load_or_create_data()
        
        if data:
            # Embed documents
            success = embed_documents(data)
            if success:
                return {"message": "Documents embedded successfully", "count": len(data)}
            else:
                raise HTTPException(status_code=500, detail="Failed to embed documents")
        else:
            raise HTTPException(status_code=400, detail="No data to embed")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    print("🚀 Starting RAG API server...")
    print("📍 Server will be available at: http://localhost:8000")
    print("📚 API documentation at: http://localhost:8000/docs")
    
    uvicorn.run(
        "rag_server:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
