#!/usr/bin/env python3
"""
Startup script for the RAG API server
This script handles environment setup and starts the RAG API
"""
import os
import sys
import subprocess
import time
from pathlib import Path

def check_requirements():
    """Check if required packages are installed"""
    try:
        import fastapi
        import uvicorn
        import sentence_transformers
        import supabase
        print("✅ All required packages are installed")
        return True
    except ImportError as e:
        print(f"❌ Missing required package: {e}")
        print("Please install requirements: pip install -r requirements.txt")
        return False

def check_environment():
    """Check if environment variables are set"""
    env_file = Path('.env.local')
    if not env_file.exists():
        print("❌ .env.local file not found")
        print("Please create .env.local with your Supabase credentials:")
        print("SUPABASE_URL=your_supabase_url")
        print("SUPABASE_SERVICE_KEY=your_supabase_service_key")
        return False
    
    # Load environment variables
    from dotenv import load_dotenv
    load_dotenv('.env.local')
    
    if not os.getenv('SUPABASE_URL') or not os.getenv('SUPABASE_SERVICE_KEY'):
        print("❌ Supabase credentials not found in .env.local")
        print("Please add SUPABASE_URL and SUPABASE_SERVICE_KEY to your .env.local file")
        return False
    
    print("✅ Environment variables configured")
    return True

def start_rag_api():
    """Start the RAG API server"""
    print("🚀 Starting Promptly RAG API...")
    print("=" * 50)
    
    # Check requirements
    if not check_requirements():
        sys.exit(1)
    
    # Check environment
    if not check_environment():
        sys.exit(1)
    
    # Start the server
    try:
        print("📍 RAG API will be available at: http://localhost:8000")
        print("📚 API documentation at: http://localhost:8000/docs")
        print("🔍 Health check at: http://localhost:8000/health")
        print("⚡ Main query endpoint: POST http://localhost:8000/query")
        print("=" * 50)
        print("Press Ctrl+C to stop the server")
        print("=" * 50)
        
        # Start uvicorn server
        subprocess.run([
            sys.executable, "-m", "uvicorn", 
            "rag_api:app", 
            "--host", "0.0.0.0", 
            "--port", "8000", 
            "--reload",
            "--log-level", "info"
        ])
        
    except KeyboardInterrupt:
        print("\n🛑 RAG API server stopped")
    except Exception as e:
        print(f"❌ Error starting RAG API: {e}")
        sys.exit(1)

if __name__ == "__main__":
    start_rag_api()
