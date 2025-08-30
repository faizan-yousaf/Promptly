#!/usr/bin/env python3
"""
Complete RAG System Setup for Promptly
This script handles all aspects of RAG setup including database, embeddings, and testing
"""

import os
import sys
import json
import subprocess
from typing import Dict, List, Any
from dotenv import load_dotenv

# Load environment variables
load_dotenv('.env.local')

def check_dependencies() -> bool:
    """Check if all required dependencies are installed"""
    print("🔍 Checking dependencies...")
    
    required_packages = [
        'torch',
        'transformers', 
        'sentence_transformers',
        'supabase',
        'aiohttp',
        'dotenv',
        'fastapi',
        'uvicorn'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
            print(f"✅ {package}")
        except ImportError:
            print(f"❌ {package} - MISSING")
            missing_packages.append(package)
    
    if missing_packages:
        print(f"\n❌ Missing packages: {', '.join(missing_packages)}")
        print("Installing missing packages...")
        
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install"] + missing_packages)
            print("✅ Dependencies installed successfully!")
            return True
        except subprocess.CalledProcessError:
            print("❌ Failed to install dependencies")
            return False
    
    print("✅ All dependencies are installed!")
    return True

def check_environment() -> bool:
    """Check environment variables"""
    print("\n🔍 Checking environment variables...")
    
    required_vars = [
        'SUPABASE_URL',
        'SUPABASE_SERVICE_KEY',
        'GEMINI_API_KEY',
        'GROQ_API_KEY'
    ]
    
    optional_vars = [
        'SITE_URL'
    ]
    
    missing_vars = []
    
    for var in required_vars:
        if os.getenv(var):
            print(f"✅ {var}")
        else:
            print(f"❌ {var} - MISSING")
            missing_vars.append(var)
    
    for var in optional_vars:
        if os.getenv(var):
            print(f"✅ {var} (optional)")
        else:
            print(f"⚠️ {var} - NOT SET (optional)")
    
    if missing_vars:
        print(f"\n❌ Missing required environment variables: {', '.join(missing_vars)}")
        print("Please set them in your .env.local file")
        return False
    
    print("✅ Environment variables are configured!")
    return True

def setup_database() -> bool:
    """Set up the database schema"""
    print("\n🔍 Setting up database schema...")
    
    try:
        from supabase import create_client
        
        url = os.getenv("SUPABASE_URL")
        key = os.getenv("SUPABASE_SERVICE_KEY")
        
        if not url or not key:
            print("❌ Supabase credentials not found")
            return False
        
        supabase = create_client(url, key)
        
        # SQL to create the documents table with pgvector
        create_table_sql = """
        -- Enable the pgvector extension
        CREATE EXTENSION IF NOT EXISTS vector;
        
        -- Create the documents table
        CREATE TABLE IF NOT EXISTS documents (
            id BIGSERIAL PRIMARY KEY,
            content TEXT NOT NULL,
            embedding vector(384),
            metadata JSONB DEFAULT '{}',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        -- Create the similarity search function
        CREATE OR REPLACE FUNCTION match_documents(
            query_embedding vector(384),
            match_count int DEFAULT 3
        )
        RETURNS TABLE (
            id bigint,
            content text,
            metadata jsonb,
            similarity float
        )
        LANGUAGE plpgsql
        AS $$
        BEGIN
            RETURN QUERY
            SELECT
                documents.id,
                documents.content,
                documents.metadata,
                1 - (documents.embedding <=> query_embedding) AS similarity
            FROM documents
            WHERE documents.embedding IS NOT NULL
            ORDER BY documents.embedding <=> query_embedding
            LIMIT match_count;
        END;
        $$;
        """
        
        print("⚠️ Database schema setup requires manual execution in Supabase dashboard")
        print("Please run the following SQL in your Supabase SQL editor:")
        print("\n" + "="*50)
        print(create_table_sql)
        print("="*50)
        
        # Test if table exists
        try:
            response = supabase.table("documents").select("count", count="exact").execute()
            print("✅ Documents table exists!")
            return True
        except Exception as e:
            print(f"⚠️ Documents table may not exist: {e}")
            print("Please run the SQL commands above in your Supabase dashboard")
            return False
        
    except Exception as e:
        print(f"❌ Database setup failed: {e}")
        return False

def create_sample_data() -> bool:
    """Create and embed sample data"""
    print("\n🔍 Creating sample data...")
    
    try:
        from embed import embed_documents, create_sample_data
        
        # Create sample data
        data = create_sample_data()
        
        # Embed documents
        success = embed_documents(data)
        
        if success:
            print(f"✅ Successfully embedded {len(data)} documents")
            return True
        else:
            print("❌ Failed to embed documents")
            return False
            
    except Exception as e:
        print(f"❌ Sample data creation failed: {e}")
        return False

def test_rag_system() -> bool:
    """Test the complete RAG system"""
    print("\n🔍 Testing RAG system...")
    
    try:
        # Import and test the RAG components
        from embed import embed_text, load_or_create_data
        from retriever import retrieve_relevant_docs
        from rag_pipeline.rag_pipeline import run_rag_simple
        
        # Test embedding
        print("  Testing embedding...")
        test_embedding = embed_text("Test query")
        if test_embedding:
            print("  ✅ Embedding works")
        else:
            print("  ❌ Embedding failed")
            return False
        
        # Test data loading
        print("  Testing data loading...")
        data = load_or_create_data()
        if data:
            print(f"  ✅ Loaded {len(data)} documents")
        else:
            print("  ❌ Data loading failed")
            return False
        
        # Test retrieval
        print("  Testing retrieval...")
        results = retrieve_relevant_docs("What is Promptly?", top_k=2)
        if results:
            print(f"  ✅ Retrieved {len(results)} documents")
        else:
            print("  ⚠️ No documents retrieved (this is normal if no data is embedded yet)")
        
        # Test RAG pipeline
        print("  Testing RAG pipeline...")
        response = run_rag_simple("What is Promptly?", top_k=2)
        if response:
            print("  ✅ RAG pipeline works")
            print(f"  📝 Sample response: {response[:100]}...")
        else:
            print("  ❌ RAG pipeline failed")
            return False
        
        print("✅ RAG system test completed!")
        return True
        
    except Exception as e:
        print(f"❌ RAG system test failed: {e}")
        return False

def create_startup_scripts() -> bool:
    """Create startup scripts for easy RAG system management"""
    print("\n🔍 Creating startup scripts...")
    
    try:
        # Create Windows batch file
        with open("start_rag.bat", "w") as f:
            f.write("""@echo off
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
""")
        
        # Create PowerShell script
        with open("start_rag.ps1", "w") as f:
            f.write("""# Start Promptly RAG System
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
""")
        
        # Create shell script for Unix systems
        with open("start_rag.sh", "w") as f:
            f.write("""#!/bin/bash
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
""")
        
        # Make shell script executable
        os.chmod("start_rag.sh", 0o755)
        
        print("✅ Startup scripts created:")
        print("  - start_rag.bat (Windows)")
        print("  - start_rag.ps1 (PowerShell)")
        print("  - start_rag.sh (Unix/Linux/macOS)")
        
        return True
        
    except Exception as e:
        print(f"❌ Failed to create startup scripts: {e}")
        return False

def main():
    """Main setup function"""
    print("🚀 Promptly RAG System Complete Setup")
    print("=" * 50)
    
    # Step 1: Check dependencies
    if not check_dependencies():
        print("\n❌ Setup failed: Missing dependencies")
        return False
    
    # Step 2: Check environment
    if not check_environment():
        print("\n❌ Setup failed: Environment not configured")
        return False
    
    # Step 3: Setup database
    if not setup_database():
        print("\n❌ Setup failed: Database setup failed")
        return False
    
    # Step 4: Test RAG system
    if not test_rag_system():
        print("\n❌ Setup failed: RAG system not working")
        return False
    
    # Step 5: Create sample data
    print("\n🤔 Would you like to create sample data? (y/n): ", end="")
    try:
        response = input().lower().strip()
        if response in ['y', 'yes']:
            if create_sample_data():
                print("✅ Sample data created successfully!")
            else:
                print("⚠️ Sample data creation failed")
    except KeyboardInterrupt:
        print("\n⚠️ Skipping sample data creation")
    
    # Step 6: Create startup scripts
    create_startup_scripts()
    
    print("\n🎉 RAG System Setup Complete!")
    print("\n📋 Next Steps:")
    print("1. Run the SQL commands in your Supabase dashboard (if not done already)")
    print("2. Start the RAG system:")
    print("   - Windows: run start_rag.bat")
    print("   - PowerShell: run start_rag.ps1")
    print("   - Unix/Linux/macOS: run ./start_rag.sh")
    print("3. Or start manually:")
    print("   - Terminal 1: python rag_server.py")
    print("   - Terminal 2: npm run dev")
    print("4. Test the system:")
    print("   - Visit http://localhost:3000")
    print("   - Check API docs at http://localhost:8000/docs")
    print("   - Test RAG at http://localhost:3000/api/rag")
    
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
