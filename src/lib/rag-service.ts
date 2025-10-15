/**
 * RAG Service for integrating with the RAG API
 * Handles context retrieval and error handling
 */

export interface RAGContextResponse {
  context: string[];
  metadata?: Array<{
    content: string;
    metadata?: any;
  }>;
  success: boolean;
  processing_time: number;
  error?: string;
  query: string;
  timestamp: string;
}

export interface RAGQueryRequest {
  query: string;
  top_k?: number;
  include_metadata?: boolean;
}

export class RAGService {
  private baseUrl: string;
  private timeout: number;

  constructor(baseUrl: string = process.env.RAG_API_URL || 'http://localhost:8000', timeout: number = 10000) {
    this.baseUrl = baseUrl;
    this.timeout = timeout;
  }

  /**
   * Get RAG context for a query
   * This is the main method used by the LLM pipeline
   */
  async getContext(request: RAGQueryRequest): Promise<RAGContextResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseUrl}/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: request.query,
          top_k: request.top_k || 3,
          include_metadata: request.include_metadata || false,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`RAG API error: ${response.status} ${response.statusText}`);
      }

      const data: RAGContextResponse = await response.json();
      
      // Log the result for debugging
      if (data.success && data.context.length > 0) {
        console.log(`✅ RAG found ${data.context.length} relevant documents in ${data.processing_time}ms`);
      } else if (data.success && data.context.length === 0) {
        console.log(`⚠️ RAG found no relevant context for query: "${request.query}"`);
      } else {
        console.log(`❌ RAG failed: ${data.error}`);
      }

      return data;
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          console.log('⏰ RAG request timed out, falling back to direct LLM');
          throw new Error('RAG request timeout');
        }
        console.log(`❌ RAG service error: ${error.message}`);
        throw error;
      }
      
      throw new Error('Unknown RAG service error');
    }
  }

  /**
   * Check if RAG service is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000), // 5 second timeout for health check
      });
      
      return response.ok;
    } catch (error) {
      console.log('RAG service not available:', error);
      return false;
    }
  }

  /**
   * Get service status
   */
  async getStatus(): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/status`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });
      
      if (!response.ok) {
        throw new Error(`Status check failed: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.log('Failed to get RAG status:', error);
      return { status: 'unhealthy', error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }
}

// Create a singleton instance
export const ragService = new RAGService();

// Helper function to get RAG context with fallback
export async function getRAGContextWithFallback(
  query: string, 
  topK: number = 3
): Promise<{ context: string[]; source: 'rag' | 'fallback'; error?: string }> {
  try {
    const result = await ragService.getContext({ query, top_k: topK });
    
    if (result.success && result.context.length > 0) {
      return {
        context: result.context,
        source: 'rag' as const,
      };
    } else {
      return {
        context: [],
        source: 'fallback' as const,
        error: result.error || 'No relevant context found',
      };
    }
  } catch (error) {
    console.log('RAG service unavailable, using fallback');
    return {
      context: [],
      source: 'fallback' as const,
      error: error instanceof Error ? error.message : 'RAG service unavailable',
    };
  }
}
