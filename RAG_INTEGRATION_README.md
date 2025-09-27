# RAG Integration for Promptly

This document explains the RAG (Retrieval-Augmented Generation) integration implemented in Promptly.

## Overview

The RAG integration provides context-aware prompt generation by:
1. **RAG-First Logic**: Every user query first attempts to retrieve relevant context from a knowledge base
2. **Context-Aware Generation**: If context is found, it's passed to the LLM for better, more informed responses
3. **Graceful Fallback**: If RAG fails or returns no context, the system falls back to direct LLM generation
4. **Maintained Response Structure**: All responses maintain the exact same format as before

## Architecture

```
User Query → RAG API → Context Retrieval → LLM (with context) → Response
                ↓
            Fallback to Direct LLM (if RAG fails)
```

## Components

### 1. RAG API Server (`rag_api.py`)
- **FastAPI-based production server**
- **Main endpoint**: `POST /query` - Returns context for LLM integration
- **Health checks**: `GET /health`, `GET /status`
- **Full RAG endpoint**: `POST /rag/query` - Complete RAG + AI response
- **CORS enabled** for frontend integration

### 2. RAG Service (`src/lib/rag-service.ts`)
- **TypeScript service** for frontend-backend communication
- **Automatic fallback** handling
- **Timeout management** (10 second default)
- **Error handling** and logging

### 3. Enhanced AI Service (`src/lib/ai.ts`)
- **RAG-first logic** in `generatePromptResponse()`
- **Context integration** in prompt building
- **Maintained response structure**
- **Comprehensive logging** for debugging

## Setup Instructions

### 1. Environment Setup

Create `.env.local` with your Supabase credentials:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Start RAG API

**Option A: Using Python script**
```bash
python start_rag_api.py
```

**Option B: Using batch file (Windows)**
```cmd
start_rag_api.bat
```

**Option C: Direct uvicorn**
```bash
uvicorn rag_api:app --host 0.0.0.0 --port 8000 --reload
```

### 4. Start Frontend

```bash
npm run dev
```

## API Endpoints

### RAG API (Port 8000)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Root endpoint with service info |
| `/health` | GET | Health check for monitoring |
| `/status` | GET | Detailed status with database connection |
| `/query` | POST | **Main endpoint** - Get context for LLM |
| `/rag/query` | POST | Full RAG + AI response generation |
| `/rag/context/{query}` | GET | Simple context retrieval |
| `/rag/embed` | POST | Trigger document embedding |

### Frontend API (Port 3000)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/generate-prompt` | POST | **Enhanced with RAG integration** |

## Request/Response Formats

### RAG Query Request
```json
{
  "query": "user's prompt request",
  "top_k": 3,
  "include_metadata": false
}
```

### RAG Context Response
```json
{
  "context": ["relevant document 1", "relevant document 2"],
  "success": true,
  "processing_time": 0.123,
  "error": null,
  "query": "user's prompt request",
  "timestamp": "2024-01-01T12:00:00Z"
}
```

## How It Works

### 1. User Submits Query
- User enters prompt request in the frontend
- Request sent to `/api/generate-prompt`

### 2. RAG Context Retrieval
- Frontend calls RAG service to get context
- RAG service calls `POST /query` on RAG API
- Returns relevant documents or empty array

### 3. LLM Generation
- If context found: LLM generates response with context
- If no context: LLM generates response normally
- Response maintains exact same structure as before

### 4. Response Delivery
- Enhanced response sent back to user
- Console logs show whether RAG was used or not

## Logging and Debugging

### Console Logs
The system provides detailed logging:

```
🔍 Attempting RAG context retrieval...
✅ RAG found 3 relevant documents, using context-aware generation
🤖 Attempting primary model: gemini (with RAG context)
✅ Primary model gemini succeeded with RAG context (3 docs)
```

Or for fallback:
```
⚠️ RAG fallback: No relevant context found, using direct LLM generation
🤖 Attempting primary model: gemini (direct generation)
✅ Primary model gemini succeeded with direct generation
```

### Error Handling
- **RAG timeout**: Falls back to direct LLM
- **RAG service down**: Falls back to direct LLM
- **No context found**: Falls back to direct LLM
- **LLM failure**: Uses fallback models as before

## Deployment

### Local Development
1. Start RAG API: `python start_rag_api.py`
2. Start Frontend: `npm run dev`

### Production Deployment

#### RAG API (Render/Railway/Fly.io)
1. Deploy `rag_api.py` as a Python service
2. Set environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_KEY`
3. Update CORS origins in `rag_api.py`

#### Frontend (Vercel)
1. Deploy as usual
2. Update RAG service URL in `src/lib/rag-service.ts`
3. Set production RAG API URL

## Configuration

### RAG Service Configuration
```typescript
// src/lib/rag-service.ts
const ragService = new RAGService(
  'http://localhost:8000', // RAG API URL
  10000 // Timeout in ms
);
```

### RAG API Configuration
```python
# rag_api.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://your-production-domain.com"
    ],
    # ... other settings
)
```

## Monitoring

### Health Checks
- **RAG API**: `GET http://localhost:8000/health`
- **Frontend**: `GET http://localhost:3000/api/ai-status`

### Status Monitoring
- **RAG API**: `GET http://localhost:8000/status`
- Shows database connection status
- Shows embedding model status

## Troubleshooting

### Common Issues

1. **RAG API not starting**
   - Check Python dependencies: `pip install -r requirements.txt`
   - Check environment variables in `.env.local`
   - Check port 8000 is available

2. **No context being retrieved**
   - Check Supabase connection
   - Verify documents are embedded
   - Check embedding model is loaded

3. **CORS errors**
   - Update CORS origins in `rag_api.py`
   - Check frontend URL matches allowed origins

4. **Timeout errors**
   - Increase timeout in `rag-service.ts`
   - Check RAG API performance
   - Monitor database query performance

### Debug Mode
Enable detailed logging by setting log level to `debug` in `rag_api.py`:
```python
uvicorn.run("rag_api:app", log_level="debug")
```

## Performance Considerations

### RAG API Performance
- **Context retrieval**: ~100-500ms typical
- **Database queries**: Optimized with pgvector
- **Embedding model**: Cached after first load

### Frontend Performance
- **RAG timeout**: 10 seconds (configurable)
- **Parallel processing**: RAG and LLM calls are optimized
- **Caching**: Consider implementing response caching

## Future Enhancements

1. **Response Caching**: Cache RAG responses for repeated queries
2. **Context Ranking**: Improve relevance scoring
3. **Multi-modal RAG**: Support for images and documents
4. **Real-time Updates**: Live knowledge base updates
5. **Analytics**: Track RAG usage and effectiveness

## Support

For issues or questions:
1. Check the console logs for detailed error messages
2. Verify all services are running and accessible
3. Check environment variables and configuration
4. Review the troubleshooting section above
