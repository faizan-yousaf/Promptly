# retriever.py
from supabase import create_client
from sentence_transformers import SentenceTransformer
import os
from typing import List, Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv('.env.local')

# Supabase configuration - use same as embed.py
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ Supabase credentials not found in environment variables")
    print("Please set SUPABASE_URL and SUPABASE_SERVICE_KEY in your .env.local file")
    supabase = None
else:
    try:
        supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
        print("✅ Supabase client initialized for retrieval")
    except Exception as e:
        print(f"❌ Error initializing Supabase client: {e}")
        supabase = None

# Load same model used in ingestion
try:
    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    print("✅ Embedding model loaded for retrieval")
except Exception as e:
    print(f"❌ Error loading embedding model: {e}")
    model = None

def embed_query(query: str) -> Optional[List[float]]:
    """
    Convert query to embedding vector
    """
    if not model:
        raise Exception("Embedding model not loaded")
    
    try:
        embedding = model.encode(query).tolist()
        return embedding
    except Exception as e:
        print(f"❌ Error creating query embedding: {e}")
        return None

def retrieve_relevant_docs(query: str, top_k: int = 3) -> List[str]:
    """
    Retrieves top_k most relevant docs from Supabase pgvector
    """
    if not supabase:
        print("❌ Supabase client not initialized")
        return []
    
    try:
        # Convert query to embedding
        query_embedding = embed_query(query)
        if not query_embedding:
            return []
        
        # Call Supabase similarity search
        response = supabase.rpc(
            "match_documents",  # this should be the pg function you made for similarity search
            {"query_embedding": query_embedding, "match_count": top_k}
        ).execute()

        if response.data:
            return [r["content"] for r in response.data]
        else:
            print("⚠️ No documents found in similarity search")
            return []
            
    except Exception as e:
        print(f"❌ Error retrieving documents: {e}")
        return []

def retrieve_with_metadata(query: str, top_k: int = 3) -> List[dict]:
    """
    Retrieves documents with metadata
    """
    if not supabase:
        print("❌ Supabase client not initialized")
        return []
    
    try:
        # Convert query to embedding
        query_embedding = embed_query(query)
        if not query_embedding:
            return []
        
        # Call Supabase similarity search
        response = supabase.rpc(
            "match_documents",
            {"query_embedding": query_embedding, "match_count": top_k}
        ).execute()

        if response.data:
            return response.data
        else:
            print("⚠️ No documents found in similarity search")
            return []
            
    except Exception as e:
        print(f"❌ Error retrieving documents: {e}")
        return []

# Backward compatibility
def query_supabase(question: str, top_k: int = 3) -> List[str]:
    """
    Alias for retrieve_relevant_docs for backward compatibility
    """
    return retrieve_relevant_docs(question, top_k)

if __name__ == "__main__":
    # Test the retrieval system
    test_query = "What is Promptly?"
    print(f"🔍 Testing retrieval with query: '{test_query}'")
    
    results = retrieve_relevant_docs(test_query, top_k=3)
    if results:
        print(f"✅ Found {len(results)} relevant documents:")
        for i, doc in enumerate(results, 1):
            print(f"{i}. {doc[:100]}...")
    else:
        print("❌ No results found")
