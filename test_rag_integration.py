#!/usr/bin/env python3
"""
Test script for RAG integration
Tests the complete RAG-first flow
"""
import requests
import json
import time
import sys

def test_rag_api():
    """Test RAG API endpoints"""
    base_url = "http://localhost:8000"
    
    print("🧪 Testing RAG API...")
    print("=" * 50)
    
    # Test health check
    try:
        response = requests.get(f"{base_url}/health", timeout=5)
        if response.status_code == 200:
            print("✅ Health check passed")
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Health check error: {e}")
        return False
    
    # Test status endpoint
    try:
        response = requests.get(f"{base_url}/status", timeout=5)
        if response.status_code == 200:
            status = response.json()
            print(f"✅ Status check passed: {status.get('status', 'unknown')}")
        else:
            print(f"❌ Status check failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Status check error: {e}")
    
    # Test query endpoint
    test_query = "How to create effective prompts for AI models?"
    try:
        response = requests.post(
            f"{base_url}/query",
            json={"query": test_query, "top_k": 3},
            timeout=10
        )
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Query test passed")
            print(f"   - Context found: {len(data.get('context', []))} documents")
            print(f"   - Processing time: {data.get('processing_time', 0):.3f}s")
            print(f"   - Success: {data.get('success', False)}")
        else:
            print(f"❌ Query test failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Query test error: {e}")
        return False
    
    return True

def test_frontend_api():
    """Test frontend API with RAG integration"""
    base_url = "http://localhost:3000"
    
    print("\n🧪 Testing Frontend API with RAG...")
    print("=" * 50)
    
    test_payload = {
        "userInput": "Create a prompt for writing technical documentation",
        "model": "gemini",
        "style": "structured",
        "role": "developer",
        "language": "en",
        "agentMode": False,
        "format": "text"
    }
    
    try:
        response = requests.post(
            f"{base_url}/api/generate-prompt",
            json=test_payload,
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Frontend API test passed")
            print(f"   - Response length: {len(data.get('prompt', ''))}")
            print(f"   - Processing time: {data.get('processingTime', 0)}ms")
            print(f"   - Model used: {data.get('model', 'unknown')}")
            
            # Check if response contains expected sections
            prompt = data.get('prompt', '')
            if 'Selected Technique' in prompt and 'Enhanced Prompt' in prompt:
                print("✅ Response structure looks correct")
            else:
                print("⚠️ Response structure may be incomplete")
                
        else:
            print(f"❌ Frontend API test failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Frontend API test error: {e}")
        return False
    
    return True

def main():
    """Run all tests"""
    print("🚀 RAG Integration Test Suite")
    print("=" * 50)
    print("Make sure both services are running:")
    print("1. RAG API: python start_rag_api.py")
    print("2. Frontend: npm run dev")
    print("=" * 50)
    
    # Wait a moment for user to read
    time.sleep(2)
    
    # Test RAG API
    rag_success = test_rag_api()
    
    # Test Frontend API
    frontend_success = test_frontend_api()
    
    # Summary
    print("\n📊 Test Results Summary")
    print("=" * 50)
    print(f"RAG API: {'✅ PASSED' if rag_success else '❌ FAILED'}")
    print(f"Frontend API: {'✅ PASSED' if frontend_success else '❌ FAILED'}")
    
    if rag_success and frontend_success:
        print("\n🎉 All tests passed! RAG integration is working correctly.")
        return 0
    else:
        print("\n❌ Some tests failed. Check the logs above for details.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
