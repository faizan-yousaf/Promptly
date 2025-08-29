from supabase import create_client
from sentence_transformers import SentenceTransformer
import os

# Load .env
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")
supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

# Load same model used in ingestion
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

def query_supabase(question, top_k=3):
    # Convert question into embedding
    query_embedding = model.encode(question).tolist()
    
    # Call Supabase similarity search
    response = supabase.rpc(
        "match_documents",
        {"query_embedding": query_embedding, "match_count": top_k}
    ).execute()

    if response.data:
        return [doc["content"] for doc in response.data]
    return []


from supabase_query import query_supabase

matches = query_supabase("What services does Fassal.ai provide?")
print(matches)
