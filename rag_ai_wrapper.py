"""
Python wrapper for TypeScript AI functions to enable RAG integration
"""
import os
import json
import asyncio
from typing import Optional, Dict, Any
import aiohttp

# Configuration
API_BASE_URL = os.getenv("SITE_URL", "http://localhost:3000")

class RAGAIWrapper:
    """
    Wrapper class to interact with the existing AI system
    """
    
    def __init__(self):
        self.api_base = API_BASE_URL
        self.session = None
    
    async def _get_session(self):
        """Get or create aiohttp session"""
        if self.session is None:
            self.session = aiohttp.ClientSession()
        return self.session
    
    async def _make_request(self, endpoint: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Make HTTP request to the AI API"""
        try:
            session = await self._get_session()
            url = f"{self.api_base}/api/{endpoint}"
            
            async with session.post(url, json=data) as response:
                if response.status == 200:
                    return await response.json()
                else:
                    error_text = await response.text()
                    print(f"❌ API Error {response.status}: {error_text}")
                    return None
        except Exception as e:
            print(f"❌ Request error: {e}")
            return None
    
    async def call_gemini_rag(self, prompt: str) -> str:
        """Call Gemini with RAG-enhanced prompt"""
        try:
            data = {
                "userInput": prompt,
                "model": "gemini",
                "style": "analytical",  # Good for RAG responses
                "role": "researcher",   # Good for knowledge-based responses
                "language": "en",
                "agentMode": False
            }
            
            result = await self._make_request("generate-prompt", data)
            
            if result and "prompt" in result:
                return result["prompt"]
            else:
                return "Sorry, I couldn't generate a response at the moment."
                
        except Exception as e:
            print(f"❌ Gemini RAG error: {e}")
            return f"Error calling Gemini: {str(e)}"
    
    async def call_groq_rag(self, prompt: str) -> str:
        """Call Groq with RAG-enhanced prompt"""
        try:
            data = {
                "userInput": prompt,
                "model": "groq",
                "style": "analytical",  # Good for RAG responses
                "role": "researcher",   # Good for knowledge-based responses
                "language": "en",
                "agentMode": False
            }
            
            result = await self._make_request("generate-prompt", data)
            
            if result and "prompt" in result:
                return result["prompt"]
            else:
                return "Sorry, I couldn't generate a response at the moment."
                
        except Exception as e:
            print(f"❌ Groq RAG error: {e}")
            return f"Error calling Groq: {str(e)}"
    
    async def close(self):
        """Close the session"""
        if self.session:
            await self.session.close()
            self.session = None

# Global wrapper instance
_rag_wrapper = None

async def get_rag_wrapper() -> RAGAIWrapper:
    """Get or create the global RAG wrapper instance"""
    global _rag_wrapper
    if _rag_wrapper is None:
        _rag_wrapper = RAGAIWrapper()
    return _rag_wrapper

async def call_gemini_rag(prompt: str) -> str:
    """Call Gemini with RAG-enhanced prompt"""
    wrapper = await get_rag_wrapper()
    return await wrapper.call_gemini_rag(prompt)

async def call_groq_rag(prompt: str) -> str:
    """Call Groq with RAG-enhanced prompt"""
    wrapper = await get_rag_wrapper()
    return await wrapper.call_groq_rag(prompt)

async def close_rag_wrapper():
    """Close the global RAG wrapper"""
    global _rag_wrapper
    if _rag_wrapper:
        await _rag_wrapper.close()
        _rag_wrapper = None

# Synchronous wrappers for compatibility
def call_gemini_rag_sync(prompt: str) -> str:
    """Synchronous wrapper for Gemini RAG call"""
    try:
        loop = asyncio.get_event_loop()
        return loop.run_until_complete(call_gemini_rag(prompt))
    except RuntimeError:
        # If no event loop is running, create one
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        try:
            return loop.run_until_complete(call_gemini_rag(prompt))
        finally:
            loop.close()

def call_groq_rag_sync(prompt: str) -> str:
    """Synchronous wrapper for Groq RAG call"""
    try:
        loop = asyncio.get_event_loop()
        return loop.run_until_complete(call_groq_rag(prompt))
    except RuntimeError:
        # If no event loop is running, create one
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        try:
            return loop.run_until_complete(call_groq_rag(prompt))
        finally:
            loop.close()

# Test code removed for production
