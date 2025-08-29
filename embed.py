import json
import os
from supabase import create_client, Client
from sentence_transformers import SentenceTransformer
from typing import List, Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv('.env.local')

# --- Supabase Setup ---
# Use environment variables for better security
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ Supabase credentials not found in environment variables")
    print("Please set SUPABASE_URL and SUPABASE_SERVICE_KEY in your .env.local file")
    supabase = None
else:
    try:
        supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
        print("✅ Supabase client initialized successfully")
    except Exception as e:
        print(f"❌ Error initializing Supabase client: {e}")
        supabase = None

# --- Load Embedding Model ---
try:
    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    print("✅ Embedding model loaded successfully")
except Exception as e:
    print(f"❌ Error loading embedding model: {e}")
    model = None

def embed_text(text: str) -> Optional[List[float]]:
    """
    Convert text to embedding vector
    """
    if not model:
        raise Exception("Embedding model not loaded")
    
    try:
        embedding = model.encode(text).tolist()
        return embedding
    except Exception as e:
        print(f"❌ Error creating embedding: {e}")
        return None

def create_sample_data() -> List[dict]:
    """
    Create sample Q&A data for testing
    """
    return [
        {
            "question": "What is Promptly?",
            "answer": "Promptly is an AI-powered prompt generator that helps users create professional, effective prompts for various AI models. It supports multiple AI providers like Gemini and Groq, offers different tones and styles, and includes advanced features like agent mode and multilingual support."
        },
        {
            "question": "How does RAG work?",
            "answer": "RAG (Retrieval-Augmented Generation) combines information retrieval with text generation. It first retrieves relevant documents from a knowledge base using semantic search, then uses that context to generate more accurate and informed responses."
        },
        {
            "question": "What AI models does Promptly support?",
            "answer": "Promptly currently supports Google Gemini and Groq AI models. The system can automatically fallback between models if one is unavailable, ensuring reliable service."
        },
        {
            "question": "What are the different prompt styles available?",
            "answer": "Promptly offers four main styles: Structured (organized and systematic), Creative (innovative and original), Analytical (detailed and data-driven), and Concise (clear and direct)."
        },
        {
            "question": "How do I use agent mode?",
            "answer": "Agent mode enables multi-step reasoning where the AI breaks down complex requests into logical steps, providing detailed analysis and step-by-step solutions for better understanding and implementation."
        },
        {
            "question": "What is the difference between structured and creative prompts?",
            "answer": "Structured prompts are organized and systematic with clear sections and logical flow, while creative prompts emphasize innovative approaches and creative thinking in prompt design."
        },
        {
            "question": "How do I get started with Promptly?",
            "answer": "To get started with Promptly, simply visit the application, choose your role (developer, marketer, writer, etc.), select your preferred AI model (Gemini or Groq), and start creating prompts. The system will guide you through the process."
        },
        {
            "question": "What are the benefits of using RAG?",
            "answer": "RAG provides more accurate and contextually relevant responses by combining information retrieval with text generation. It can access up-to-date information and provide more informed answers than traditional language models."
        }
    ]

def embed_documents(data: List[dict]) -> bool:
    """
    Embed and store documents in Supabase
    """
    if not supabase or not model:
        print("❌ Supabase or model not initialized")
        return False
    
    try:
        for item in data:
            content = item["question"] + " " + item["answer"]
            embedding = embed_text(content)
            
            if embedding:
                # Check if document already exists
                existing = supabase.table("documents").select("id").eq("content", content).execute()
                
                if not existing.data:
                    supabase.table("documents").insert({
                        "content": content,
                        "embedding": embedding
                    }).execute()
                    print(f"✅ Embedded: {item['question'][:50]}...")
                else:
                    print(f"⚠️ Skipped (already exists): {item['question'][:50]}...")
        
        print("✅ All documents embedded and stored successfully!")
        return True
    except Exception as e:
        print(f"❌ Error embedding documents: {e}")
        return False

def load_or_create_data() -> List[dict]:
    """
    Load data from qa_data.json or create sample data if file doesn't exist
    """
    try:
        with open("qa_data.json", "r", encoding="utf-8") as f:
            data = json.load(f)
            print(f"✅ Loaded {len(data)} items from qa_data.json")
            return data
    except FileNotFoundError:
        print("⚠️ qa_data.json not found, creating sample data...")
        sample_data = create_sample_data()
        
        # Save sample data for future use
        try:
            with open("qa_data.json", "w", encoding="utf-8") as f:
                json.dump(sample_data, f, indent=2, ensure_ascii=False)
            print("✅ Sample data saved to qa_data.json")
        except Exception as e:
            print(f"⚠️ Could not save sample data: {e}")
        
        return sample_data
    except Exception as e:
        print(f"❌ Error loading data: {e}")
        return create_sample_data()

if __name__ == "__main__":
    print("🚀 Starting document embedding process...")
    
    # Load or create data
    data = load_or_create_data()
    
    if data:
        # Embed and store documents
        success = embed_documents(data)
        if success:
            print("🎉 RAG system setup complete!")
        else:
            print("❌ RAG system setup failed")
    else:
        print("❌ No data to embed")
