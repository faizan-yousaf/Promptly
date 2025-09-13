#!/usr/bin/env python3
"""
Production-ready FastAPI server for RAG system
Optimized for integration with Promptly's LLM pipeline
"""
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uvicorn
import os
import sys
import time
import logging
from datetime import datetime

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from rag_pipeline.rag_pipeline import run_rag_simple, run_rag_with_ai
from retriever import retrieve_relevant_docs, retrieve_with_metadata

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Promptly RAG API", 
    version="1.0.0",
    description="Production-ready RAG API for Promptly's LLM pipeline integration"
)

# Add CORS middleware for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://127.0.0.1:3000",
        "https://promptly-ai.vercel.app",  # Add your production domain
        "https://*.vercel.app"  # Allow Vercel deployments
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request/Response Models
class RAGQuery(BaseModel):
    query: str
    top_k: int = 3
    include_metadata: bool = False

class RAGContextResponse(BaseModel):
    context: List[str]
    metadata: Optional[List[Dict[str, Any]]] = None
    success: bool
    processing_time: float
    error: Optional[str] = None
    query: str
    timestamp: str

class RAGFullResponse(BaseModel):
    response: str
    context: List[str]
    metadata: Optional[List[Dict[str, Any]]] = None
    success: bool
    processing_time: float
    error: Optional[str] = None
    query: str
    timestamp: str

# Health check endpoints
@app.get("/")
async def root():
    return {
        "message": "Promptly RAG API is running",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat(),
        "status": "healthy"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint for monitoring"""
    return {
        "status": "healthy", 
        "service": "rag-api",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/status")
async def status():
    """Detailed status endpoint"""
    try:
        # Test basic functionality
        test_query = "test"
        test_docs = retrieve_relevant_docs(test_query, top_k=1)
        
        return {
            "status": "healthy",
            "database_connection": "ok" if test_docs is not None else "error",
            "embedding_model": "loaded",
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }

# Main RAG endpoints
@app.post("/query", response_model=RAGContextResponse)
async def get_rag_context(request: RAGQuery):
    """
    Get RAG context for a query - optimized for LLM integration
    This is the main endpoint that will be called by your LLM pipeline
    """
    start_time = time.time()
    
    try:
        logger.info(f"RAG Query received: {request.query[:100]}...")
        
        # Retrieve relevant documents
        if request.include_metadata:
            docs_with_metadata = retrieve_with_metadata(request.query, request.top_k)
            context_docs = [doc["content"] for doc in docs_with_metadata]
            metadata = docs_with_metadata
        else:
            context_docs = retrieve_relevant_docs(request.query, request.top_k)
            metadata = None
        
        processing_time = time.time() - start_time
        
        # Log the result
        if context_docs:
            logger.info(f"RAG found {len(context_docs)} relevant documents in {processing_time:.2f}s")
        else:
            logger.info(f"RAG found no relevant documents for query in {processing_time:.2f}s")
        
        return RAGContextResponse(
            context=context_docs,
            metadata=metadata,
            success=True,
            processing_time=processing_time,
            error=None,
            query=request.query,
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        processing_time = time.time() - start_time
        error_msg = f"RAG retrieval failed: {str(e)}"
        logger.error(error_msg)
        
        return RAGContextResponse(
            context=[],
            metadata=None,
            success=False,
            processing_time=processing_time,
            error=error_msg,
            query=request.query,
            timestamp=datetime.now().isoformat()
        )

@app.post("/rag/query", response_model=RAGFullResponse)
async def rag_query(request: RAGQuery):
    """
    Full RAG query with AI response generation
    This endpoint generates a complete response using RAG + AI
    """
    start_time = time.time()
    
    try:
        logger.info(f"Full RAG Query received: {request.query[:100]}...")
        
        # Get relevant documents
        context_docs = retrieve_relevant_docs(request.query, request.top_k)
        
        if not context_docs:
            # No context found, return a simple response
            processing_time = time.time() - start_time
            return RAGFullResponse(
                response=f"I couldn't find any relevant information in my knowledge base for: '{request.query}'. Please try rephrasing your question or ask about a different topic.",
                context=[],
                success=True,
                processing_time=processing_time,
                error=None,
                query=request.query,
                timestamp=datetime.now().isoformat()
            )
        
        # Use AI to generate response with context
        try:
            response = await run_rag_with_ai(request.query, "groq", request.top_k)
        except Exception as ai_error:
            # Fallback to simple RAG if AI fails
            logger.warning(f"AI generation failed, using simple RAG: {ai_error}")
            response = run_rag_simple(request.query, request.top_k)
        
        processing_time = time.time() - start_time
        
        logger.info(f"Full RAG completed in {processing_time:.2f}s")
        
        return RAGFullResponse(
            response=response,
            context=context_docs,
            success=True,
            processing_time=processing_time,
            error=None,
            query=request.query,
            timestamp=datetime.now().isoformat()
        )
        
    except Exception as e:
        processing_time = time.time() - start_time
        error_msg = f"RAG query failed: {str(e)}"
        logger.error(error_msg)
        
        return RAGFullResponse(
            response=f"Error: {str(e)}",
            context=[],
            success=False,
            processing_time=processing_time,
            error=error_msg,
            query=request.query,
            timestamp=datetime.now().isoformat()
        )

@app.get("/rag/context/{query}")
async def get_context(query: str, top_k: int = 3):
    """
    Get context for a query without AI processing (GET endpoint for simple queries)
    """
    try:
        context_docs = retrieve_relevant_docs(query, top_k)
        return {
            "query": query,
            "context": context_docs,
            "count": len(context_docs),
            "success": True,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Context retrieval failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/rag/embed")
async def embed_documents(background_tasks: BackgroundTasks):
    """
    Trigger document embedding (runs in background)
    """
    def embed_task():
        try:
            from embed import load_or_create_data, embed_documents
            data = load_or_create_data()
            if data:
                success = embed_documents(data)
                logger.info(f"Background embedding completed: {success}")
            else:
                logger.warning("No data to embed")
        except Exception as e:
            logger.error(f"Background embedding failed: {e}")
    
    # Run embedding in background
    background_tasks.add_task(embed_task)
    
    return {
        "message": "Document embedding started in background",
        "timestamp": datetime.now().isoformat()
    }

# Error handlers
@app.exception_handler(404)
async def not_found_handler(request, exc):
    return {"error": "Endpoint not found", "status": 404}

@app.exception_handler(500)
async def internal_error_handler(request, exc):
    logger.error(f"Internal server error: {exc}")
    return {"error": "Internal server error", "status": 500}

if __name__ == "__main__":
    print("🚀 Starting Promptly RAG API server...")
    print("📍 Server will be available at: http://localhost:8000")
    print("📚 API documentation at: http://localhost:8000/docs")
    print("🔍 Health check at: http://localhost:8000/health")
    print("⚡ Main query endpoint: POST http://localhost:8000/query")
    
    uvicorn.run(
        "rag_api:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
