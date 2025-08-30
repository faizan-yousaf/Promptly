# rag_pipeline.py
import os
import sys
import asyncio
from typing import List, Optional

# Add parent folder (Promptly/) to Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from embed import embed_text
from retriever import retrieve_relevant_docs

# Import the AI functions from the existing system
try:
    # We'll need to create a Python wrapper for the TypeScript AI functions
    from rag_ai_wrapper import call_gemini_rag, call_groq_rag
    AI_WRAPPER_AVAILABLE = True
except ImportError:
    print("⚠️ AI wrapper not available, using fallback")
    AI_WRAPPER_AVAILABLE = False

def create_rag_prompt(query: str, context: List[str]) -> str:
    """
    Create a RAG-enhanced prompt with context
    """
    context_text = "\n".join(context) if context else "No relevant context found."
    
    return f"""You are an expert AI assistant with access to a knowledge base. Use the following context to provide accurate and helpful answers.

## Context Information:
{context_text}

## User Query:
{query}

## Instructions:
1. Use the provided context to answer the user's query
2. If the context doesn't contain relevant information, acknowledge this and provide a general helpful response
3. Cite specific information from the context when possible
4. Be concise but comprehensive
5. If you're unsure about something, say so rather than making assumptions

## Your Response:"""

def run_rag_simple(query: str, top_k: int = 3) -> str:
    """
    Simple RAG implementation without external AI calls
    """
    try:
        # 1. Retrieve relevant documents
        docs = retrieve_relevant_docs(query, top_k=top_k)
        
        if not docs:
            return f"I couldn't find any relevant information in my knowledge base for: '{query}'. Please try rephrasing your question or ask about a different topic."
        
        # 2. Create context-aware response
        context = "\n\n".join(docs)
        
        # 3. Return a structured response
        response = f"""Based on my knowledge base, here's what I found:

**Relevant Information:**
{context}

**Answer:**
The information above should help answer your question: "{query}"

If you need more specific details or have follow-up questions, please let me know!"""
        
        return response
        
    except Exception as e:
        return f"Sorry, I encountered an error while searching my knowledge base: {str(e)}"

async def run_rag_with_ai(query: str, provider: str = "gemini", top_k: int = 3) -> str:
    """
    RAG implementation with AI model integration
    """
    try:
        # 1. Retrieve relevant documents
        docs = retrieve_relevant_docs(query, top_k=top_k)
        
        if not docs:
            return f"I couldn't find any relevant information in my knowledge base for: '{query}'. Please try rephrasing your question or ask about a different topic."
        
        # 2. Create RAG-enhanced prompt
        rag_prompt = create_rag_prompt(query, docs)
        
        # 3. Send to AI provider
        if AI_WRAPPER_AVAILABLE:
            if provider == "gemini":
                return await call_gemini_rag(rag_prompt)
            elif provider == "groq":
                return await call_groq_rag(rag_prompt)
            else:
                return "❌ Provider not supported"
        else:
            # Fallback to simple RAG
            return run_rag_simple(query, top_k)
            
    except Exception as e:
        return f"Sorry, I encountered an error: {str(e)}"

def run_rag(query: str, provider: str = "gemini", top_k: int = 3) -> str:
    """
    Main RAG function - synchronous wrapper
    """
    try:
        if AI_WRAPPER_AVAILABLE:
            # Run async function in sync context
            loop = asyncio.get_event_loop()
            return loop.run_until_complete(run_rag_with_ai(query, provider, top_k))
        else:
            return run_rag_simple(query, top_k)
    except Exception as e:
        return f"Sorry, I encountered an error: {str(e)}"

# Test functions and interactive mode removed for production
