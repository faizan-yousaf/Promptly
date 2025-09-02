import { NextRequest, NextResponse } from 'next/server';
import { generatePromptResponse, PromptRequest } from '@/lib/ai';

// Simple in-memory cache for RAG responses (in production, use Redis)
const ragCache = new Map<string, { response: string; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

interface RAGRequest {
  query?: string;
  userInput?: string;
  model?: 'gemini' | 'groq' | 'chatgpt' | 'claude' | 'perplexity' | 'dalle' | 'midjourney' | 'stable-diffusion' | 'bolt.new' | 'v0.dev' | 'lovable' | 'trae' | 'minimax' | 'cursor' | 'github-copilot' | 'replit' | 'codespaces';
  top_k?: number;
  use_cache?: boolean;
  style?: string;
  role?: string;
  language?: string;
  agentMode?: boolean;
  useRAG?: boolean;
  format?: 'text' | 'json' | 'xml';
}

interface RAGResponse {
  response: string;
  model: string;
  processingTime: number;
  cache_hit?: boolean;
  context_used?: boolean;
  context_docs?: string[];
}

// Function to call Python RAG system
async function callPythonRAG(query: string, top_k: number = 3): Promise<{ context: string[]; success: boolean }> {
  try {
    // Call the Python RAG system via HTTP
    const response = await fetch('http://localhost:8000/rag/query', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        top_k,
        use_ai: false // Just get context, we'll use our AI models
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return { context: data.context || [], success: true };
    } else {
      console.error('Python RAG API error:', response.status, response.statusText);
      return { context: [], success: false };
    }
  } catch (error) {
    console.error('Error calling Python RAG:', error);
    return { context: [], success: false };
  }
}

function createRAGPrompt(query: string, context: string[]): string {
  const contextText = context.length > 0 
    ? context.join('\n\n')
    : 'No relevant context found.';

  return `You are an expert AI assistant with access to a knowledge base. Use the following context to provide accurate and helpful answers.

## Context Information:
${contextText}

## User Query:
${query}

## Instructions:
1. Use the provided context to answer the user's query
2. If the context doesn't contain relevant information, acknowledge this and provide a general helpful response
3. Cite specific information from the context when possible
4. Be concise but comprehensive
5. If you're unsure about something, say so rather than making assumptions

## Your Response:`;
}

export async function POST(request: NextRequest) {
  try {
    console.log('RAG API Route called - Starting request processing');
    
    const body = await request.json();
    const { query, userInput, model = 'groq', top_k = 3, use_cache = true, style, role, language, agentMode, useRAG, format }: RAGRequest = body;

    // Get the actual query from either query or userInput field
    const actualQuery = query || userInput;
    
    // Validate required fields
    if (!actualQuery || typeof actualQuery !== 'string' || actualQuery.trim().length === 0) {
      return NextResponse.json(
        { error: 'Query or userInput is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    const startTime = Date.now();
    const cacheKey = `${actualQuery.toLowerCase().trim()}_${model}_${top_k}`;

    // Check cache if enabled
    if (use_cache) {
      const cached = ragCache.get(cacheKey);
      if (cached && (Date.now() - cached.timestamp) < CACHE_TTL) {
        return NextResponse.json({
          response: cached.response,
          model,
          processingTime: Date.now() - startTime,
          cache_hit: true,
          context_used: true
        } as RAGResponse);
      }
    }

    // Get relevant context from Python RAG system
    const { context, success } = await callPythonRAG(actualQuery, top_k);
    
    if (success && context.length > 0) {
      // Use RAG-enhanced prompt with real context
      const ragPrompt = createRAGPrompt(actualQuery, context);
      
      const promptRequest: PromptRequest = {
        prompt: ragPrompt,
        model,
        style: 'analytical', // Good for RAG responses
        role: 'researcher',   // Good for knowledge-based responses
        language: 'en',
        agentMode: false,
        format: format || 'text'
      };

      const result = await generatePromptResponse(promptRequest);
      
      // Cache the response
      if (use_cache) {
        ragCache.set(cacheKey, {
          response: result.response,
          timestamp: Date.now()
        });
      }

      return NextResponse.json({
        response: result.response,
        model: result.model,
        processingTime: result.processingTime,
        cache_hit: false,
        context_used: true,
        context_docs: context
      } as RAGResponse);
    } else {
      // No relevant context found or Python RAG failed, use regular prompt generation
      const promptRequest: PromptRequest = {
        prompt: actualQuery,
        model,
        style: 'structured',
        role: 'researcher',
        language: 'en',
        agentMode: false,
        format: format || 'text'
      };

      const result = await generatePromptResponse(promptRequest);
      
      // Cache the response
      if (use_cache) {
        ragCache.set(cacheKey, {
          response: result.response,
          timestamp: Date.now()
        });
      }

      return NextResponse.json({
        response: result.response,
        model: result.model,
        processingTime: result.processingTime,
        cache_hit: false,
        context_used: false,
        context_docs: []
      } as RAGResponse);
    }

  } catch (error) {
    console.error('RAG API Error:', error);
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    return NextResponse.json({
      message: 'RAG API is running',
      features: {
        context_search: true,
        caching: true,
        multiple_models: true,
        fallback_support: true,
        python_integration: true
      },
      status: 'operational',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get RAG status' },
      { status: 500 }
    );
  }
}
