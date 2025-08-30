# 🚀 Promptly RAG System

This document provides a complete guide to setting up and using the RAG (Retrieval-Augmented Generation) system in Promptly.

## 📋 Overview

The RAG system enhances Promptly's AI responses by:
- **Retrieving** relevant information from a knowledge base
- **Augmenting** AI prompts with contextual information
- **Generating** more accurate and informed responses

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js App   │    │   FastAPI RAG   │    │   Supabase DB   │
│   (Frontend)    │◄──►│   (Backend)     │◄──►│   (Vector DB)   │
│   localhost:3000│    │   localhost:8000│    │   (pgvector)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Setup Instructions

### 1. Prerequisites

- Python 3.8+
- Node.js 18+
- Supabase account
- AI API keys (Gemini and/or Groq)

### 2. Environment Variables

Create a `.env.local` file in your project root:

```env
# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_supabase_service_role_key

# AI Services
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key

# Application Settings
SITE_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Database Setup

Run the following SQL in your Supabase SQL editor:

```sql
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
```

### 4. Quick Setup

Run the complete setup script:

```bash
python setup_rag_complete.py
```

This script will:
- ✅ Check and install dependencies
- ✅ Validate environment variables
- ✅ Test database connection
- ✅ Create sample data (optional)
- ✅ Generate startup scripts

### 5. Manual Setup

If you prefer manual setup:

#### Install Python Dependencies
```bash
pip install -r requirements.txt
```

#### Install Node.js Dependencies
```bash
npm install
```

#### Test the System
```bash
python setup_rag.py
```

## 🚀 Running the System

### Option 1: Using Startup Scripts

**Windows:**
```bash
start_rag.bat
```

**PowerShell:**
```powershell
.\start_rag.ps1
```

**Unix/Linux/macOS:**
```bash
./start_rag.sh
```

### Option 2: Manual Startup

**Terminal 1 - RAG API Server:**
```bash
python rag_server.py
```

**Terminal 2 - Next.js App:**
```bash
npm run dev
```

## 📊 System Status

Once running, you can check the system status:

- **RAG API**: http://localhost:8000/health
- **API Documentation**: http://localhost:8000/docs
- **Next.js App**: http://localhost:3000
- **RAG Test**: http://localhost:3000/api/rag

## 🔧 API Endpoints

### RAG API (FastAPI)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | API status |
| `/health` | GET | Health check |
| `/rag/query` | POST | Process RAG query |
| `/rag/context/{query}` | GET | Get context for query |
| `/rag/embed` | POST | Trigger document embedding |

### Next.js RAG API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/rag` | POST | RAG query with AI processing |
| `/api/rag` | GET | RAG system status |

## 📝 Usage Examples

### 1. Basic RAG Query

```bash
curl -X POST http://localhost:8000/rag/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is Promptly?",
    "top_k": 3,
    "use_ai": false
  }'
```

### 2. RAG with AI Processing

```bash
curl -X POST http://localhost:3000/api/rag \
  -H "Content-Type: application/json" \
  -d '{
    "query": "How does RAG work?",
    "model": "groq",
    "top_k": 3
  }'
```

### 3. Get Context Only

```bash
curl http://localhost:8000/rag/context/What%20is%20Promptly??
```

## 🔍 Testing the System

### 1. Test RAG Pipeline

```bash
python rag_pipeline/rag_pipeline.py
```

### 2. Test Embedding

```bash
python embed.py
```

### 3. Test Retrieval

```bash
python retriever.py
```

### 4. Interactive Testing

```bash
python rag_pipeline/rag_pipeline.py "What is Promptly?"
```

## 📚 Adding Custom Data

### 1. Create Custom Data File

Create a `qa_data.json` file:

```json
[
  {
    "question": "Your question here?",
    "answer": "Your detailed answer here."
  },
  {
    "question": "Another question?",
    "answer": "Another detailed answer."
  }
]
```

### 2. Embed Custom Data

```bash
python embed.py
```

### 3. Test with Custom Data

```bash
python rag_pipeline/rag_pipeline.py "Your question here?"
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Supabase Connection Error
```
❌ Error initializing Supabase client
```
**Solution**: Check your `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` in `.env.local`

#### 2. Missing Dependencies
```
❌ Missing packages: torch, transformers, sentence_transformers
```
**Solution**: Run `pip install -r requirements.txt`

#### 3. Database Table Not Found
```
❌ Error retrieving documents: relation "documents" does not exist
```
**Solution**: Run the SQL commands in your Supabase dashboard

#### 4. RAG API Not Responding
```
❌ Error calling Python RAG: connect ECONNREFUSED
```
**Solution**: Make sure the RAG server is running (`python rag_server.py`)

#### 5. No Documents Retrieved
```
⚠️ No documents retrieved
```
**Solution**: Run `python embed.py` to create sample data

### Debug Commands

```bash
# Check environment variables
python -c "import os; from dotenv import load_dotenv; load_dotenv(); print('SUPABASE_URL:', os.getenv('SUPABASE_URL'))"

# Test Supabase connection
python -c "from supabase import create_client; import os; from dotenv import load_dotenv; load_dotenv(); client = create_client(os.getenv('SUPABASE_URL'), os.getenv('SUPABASE_SERVICE_KEY')); print('Connection successful')"

# Test embedding model
python -c "from sentence_transformers import SentenceTransformer; model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2'); print('Model loaded successfully')"
```

## 🔄 Updating the System

### 1. Update Dependencies

```bash
pip install --upgrade -r requirements.txt
npm update
```

### 2. Rebuild Embeddings

```bash
python embed.py
```

### 3. Restart Services

Stop and restart both the RAG server and Next.js app.

## 📈 Performance Optimization

### 1. Caching

The system includes built-in caching:
- RAG responses are cached for 5 minutes
- Embeddings are cached in memory
- Database queries are optimized

### 2. Batch Processing

For large datasets:
```bash
python embed.py --batch-size 100
```

### 3. Model Optimization

The system uses `sentence-transformers/all-MiniLM-L6-v2` for optimal performance.

## 🔒 Security Considerations

1. **API Keys**: Never commit API keys to version control
2. **Database Access**: Use service role keys only for backend operations
3. **CORS**: Configure CORS properly for production
4. **Rate Limiting**: Implement rate limiting for production use

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review the logs in both terminals
3. Test individual components
4. Check the API documentation at http://localhost:8000/docs

## 🎉 Success Indicators

Your RAG system is working correctly when:

- ✅ RAG API responds at http://localhost:8000/health
- ✅ Documents are retrieved for queries
- ✅ AI responses include contextual information
- ✅ No errors in console logs
- ✅ Fast response times (< 2 seconds)

---

**Happy RAG-ing! 🚀**
