import { GoogleGenerativeAI } from '@google/generative-ai'
import Groq from 'groq-sdk'
import { env, validateEnv } from './env'

// Validate environment variables on module load
validateEnv();

// Initialize AI clients (only if API keys are available)
const gemini = env.GEMINI_API_KEY ? new GoogleGenerativeAI(env.GEMINI_API_KEY) : null;
const groq = env.GROQ_API_KEY ? new Groq({ apiKey: env.GROQ_API_KEY }) : null;

// Debug: Log all environment variables for troubleshooting
console.log('🔍 Environment Variables Debug:');
console.log('GEMINI_API_KEY:', env.GEMINI_API_KEY ? 'Set' : 'Not set');
console.log('GROQ_API_KEY:', env.GROQ_API_KEY ? 'Set' : 'Not set');

export type AIModel = 'gemini' | 'groq'
export type ToneType = 'professional' | 'friendly' | 'creative'
export type RoleType = 'developer' | 'marketer' | 'writer' | 'researcher' | 'entrepreneur' | 'student'

export interface PromptRequest {
  prompt: string
  model: AIModel
  tone: ToneType
  role: RoleType
  agentMode: boolean
  language: string
}

export interface PromptResponse {
  response: string
  model: AIModel
  processingTime: number
  agentSteps?: string[]
  usage?: {
    prompt_tokens?: number
    completion_tokens?: number
    total_tokens?: number
  }
  fallbackUsed?: boolean
  fallbackReason?: string
}

// Tone modifiers
const toneModifiers = {
  professional: 'Respond in a professional, formal tone with clear structure and business-appropriate language.',
  friendly: 'Respond in a warm, approachable tone that feels conversational and helpful.',
  creative: 'Respond with creativity, using engaging language and innovative approaches.'
}

// Role context
const roleContexts = {
  developer: 'You are assisting a software developer. Focus on technical accuracy, code examples, and development best practices.',
  marketer: 'You are assisting a marketing professional. Focus on audience engagement, conversion optimization, and brand messaging.',
  writer: 'You are assisting a content writer. Focus on creative writing, content strategy, and engaging storytelling.',
  researcher: 'You are assisting a researcher. Focus on analytical thinking, data interpretation, and thorough investigation.',
  entrepreneur: 'You are assisting an entrepreneur. Focus on strategic thinking, business growth, and leadership insights.',
  student: 'You are assisting a student. Focus on learning, education, and academic development.'
}

// Language instructions
const languageInstructions = {
  en: 'Respond in English.',
  es: 'Responde en español.',
  fr: 'Répondez en français.',
  de: 'Antworten Sie auf Deutsch.',
  it: 'Rispondi in italiano.',
  pt: 'Responda em português.',
  zh: '用中文回答。',
  ja: '日本語で回答してください。',
  ko: '한국어로 답변해주세요。',
  hi: 'हिंदी में जवाब दें।',
  ar: 'الرجاء الرد باللغة العربية.',
  ru: 'Ответьте на русском языке.'
}

// Build enhanced prompt
function buildEnhancedPrompt(request: PromptRequest): string {
  const { prompt, tone, role, language } = request
  
  const toneInstruction = toneModifiers[tone]
  const roleContext = roleContexts[role]
  const langInstruction = languageInstructions[language as keyof typeof languageInstructions] || languageInstructions.en
  
  return `${roleContext}

${toneInstruction}

${langInstruction}

User Request: ${prompt}`
}

// Agent mode prompt refinement
function buildAgentPrompt(request: PromptRequest): string {
  const basePrompt = buildEnhancedPrompt(request)
  
  return `You are an advanced AI agent with multi-step reasoning capabilities. Break down the user's request into logical steps, analyze each component, and provide a comprehensive response.

Steps to follow:
1. Analyze the user's request
2. Identify key components and requirements
3. Research and gather relevant information
4. Synthesize a comprehensive response
5. Review and refine the output

${basePrompt}

Provide your step-by-step reasoning and final response.`
}

// Gemini API call
export async function callGemini(request: PromptRequest): Promise<PromptResponse> {
  if (!gemini) {
    throw new Error('Gemini API key not configured');
  }
  
  const startTime = Date.now()
  
  try {
    const model = gemini.getGenerativeModel({ model: 'gemini-1.5-flash' })
    const prompt = request.agentMode ? buildAgentPrompt(request) : buildEnhancedPrompt(request)
    
    // Add timeout to prevent hanging requests
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), 30000); // 30 second timeout
    });
    
    const result = await Promise.race([
      model.generateContent(prompt),
      timeoutPromise
    ]);
    
    const response = await result.response
    const text = response.text()
    
    const processingTime = Date.now() - startTime
    
    return {
      response: text,
      model: 'gemini',
      processingTime,
      agentSteps: request.agentMode ? extractAgentSteps(text) : undefined
    }
  } catch (error) {
    console.error('Gemini API error:', error)
    throw new Error('Failed to generate response with Gemini')
  }
}

// Groq API call
export async function callGroq(request: PromptRequest): Promise<PromptResponse> {
  if (!groq) {
    throw new Error('Groq API key not configured');
  }
  
  const startTime = Date.now()
  
  try {
    const prompt = request.agentMode ? buildAgentPrompt(request) : buildEnhancedPrompt(request)
    
    // Add timeout to prevent hanging requests
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), 30000); // 30 second timeout
    });
    
    const completion = await Promise.race([
      groq.chat.completions.create({
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        model: 'mixtral-8x7b-32768',
        temperature: 0.7,
        max_tokens: 2048,
      }),
      timeoutPromise
    ])
    
    const text = completion.choices[0]?.message?.content || ''
    const processingTime = Date.now() - startTime
    
    return {
      response: text,
      model: 'groq',
      processingTime,
      agentSteps: request.agentMode ? extractAgentSteps(text) : undefined
    }
  } catch (error) {
    console.error('Groq API error:', error)
    throw new Error('Failed to generate response with Groq')
  }
}



// Extract agent steps from response
function extractAgentSteps(response: string): string[] {
  const steps: string[] = []
  const lines = response.split('\n')
  
  for (const line of lines) {
    if (line.match(/^\d+\./)) {
      steps.push(line.trim())
    }
  }
  
  return steps.length > 0 ? steps : ['Analysis completed', 'Response generated']
}

// Get available models based on configured API keys
export function getAvailableModels(): AIModel[] {
  const available: AIModel[] = []
  
  if (gemini) available.push('gemini')
  if (groq) available.push('groq')
  
  return available
}

// Retry function with exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 2,
  baseDelay: number = 1000
): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      
      const delay = baseDelay * Math.pow(2, attempt);
      console.log(`Attempt ${attempt + 1} failed, retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('Max retries exceeded');
}

// Enhanced AI function with robust fallback mechanism
export async function generatePromptResponse(request: PromptRequest): Promise<PromptResponse> {
  const availableModels = getAvailableModels()
  
  if (availableModels.length === 0) {
    throw new Error('No AI models are configured. Please check your API keys.')
  }
  
  // Define model priority order for fallbacks
  const modelPriority = ['gemini', 'groq'] as const
  const prioritizedModels = modelPriority.filter(model => availableModels.includes(model))
  
  // If no prioritized models are available, use any available model
  const modelsToTry = prioritizedModels.length > 0 ? prioritizedModels : availableModels
  
  // Try the requested model first if it's available
  if (availableModels.includes(request.model)) {
    try {
      console.log(`Attempting primary model: ${request.model}`)
      
      let result: PromptResponse
              switch (request.model) {
          case 'gemini':
            result = await retryWithBackoff(() => callGemini(request))
            break
          case 'groq':
            result = await retryWithBackoff(() => callGroq(request))
            break
          default:
            throw new Error(`Unsupported model: ${request.model}`)
        }
      
      console.log(`Primary model ${request.model} succeeded`)
      return result
      
    } catch (error) {
      console.warn(`Primary model ${request.model} failed:`, error instanceof Error ? error.message : 'Unknown error')
      
      // Try fallback models in priority order
      for (const fallbackModel of modelsToTry) {
        if (fallbackModel === request.model) continue
        
        try {
          console.log(`Trying fallback model: ${fallbackModel}`)
          
          const fallbackRequest = { ...request, model: fallbackModel }
          let result: PromptResponse
          
          switch (fallbackModel) {
            case 'gemini':
              result = await retryWithBackoff(() => callGemini(fallbackRequest))
              break
            case 'groq':
              result = await retryWithBackoff(() => callGroq(fallbackRequest))
              break
            default:
              continue
          }
          
          // Mark as fallback response (but don't expose this to user)
          result.fallbackUsed = true
          result.fallbackReason = `Primary model ${request.model} failed, used ${fallbackModel} as fallback`
          
          console.log(`Fallback successful with ${fallbackModel}`)
          return result
          
        } catch (fallbackError) {
          console.warn(`Fallback model ${fallbackModel} also failed:`, fallbackError instanceof Error ? fallbackError.message : 'Unknown error')
          continue
        }
      }
      
      // If all models fail, throw a generic error
      throw new Error('Unable to generate response at this time. Please try again later.')
    }
  } else {
    // Requested model not available, try any available model
    for (const model of modelsToTry) {
      try {
        console.log(`Requested model ${request.model} not available, trying ${model}`)
        
        const fallbackRequest = { ...request, model }
        let result: PromptResponse
        
        switch (model) {
          case 'gemini':
            result = await retryWithBackoff(() => callGemini(fallbackRequest))
            break
          case 'groq':
            result = await retryWithBackoff(() => callGroq(fallbackRequest))
            break
          default:
            continue
        }
        
        // Mark as fallback response (but don't expose this to user)
        result.fallbackUsed = true
        result.fallbackReason = `Requested model ${request.model} not available, used ${model} instead`
        
        console.log(`Successfully used ${model} as alternative`)
        return result
        
      } catch (error) {
        console.warn(`Model ${model} failed:`, error instanceof Error ? error.message : 'Unknown error')
        continue
      }
    }
    
    throw new Error('Unable to generate response at this time. Please try again later.')
  }
}

// Health check function to test model availability
export async function checkModelHealth(): Promise<{
  [key: string]: { available: boolean; responseTime?: number; error?: string }
}> {
  const healthStatus: { [key: string]: { available: boolean; responseTime?: number; error?: string } } = {}
  
  // Test Gemini
  if (gemini) {
    try {
      const startTime = Date.now()
      const model = gemini.getGenerativeModel({ model: 'gemini-1.5-flash' })
      const result = await model.generateContent('Hello')
      const responseTime = Date.now() - startTime
      healthStatus.gemini = { available: true, responseTime }
    } catch (error) {
      healthStatus.gemini = { 
        available: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }
    }
  } else {
    healthStatus.gemini = { available: false, error: 'API key not configured' }
  }
  
  // Test Groq
  if (groq) {
    try {
      const startTime = Date.now()
      const completion = await groq.chat.completions.create({
        messages: [{ role: 'user', content: 'Hello' }],
        model: 'mixtral-8x7b-32768',
        max_tokens: 10,
      })
      const responseTime = Date.now() - startTime
      healthStatus.groq = { available: true, responseTime }
    } catch (error) {
      healthStatus.groq = { 
        available: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }
    }
  } else {
    healthStatus.groq = { available: false, error: 'API key not configured' }
  }
  

  
  return healthStatus
}

// Get model status for debugging
export function getModelStatus() {
  return {
    gemini: !!gemini,
    groq: !!groq,
    availableModels: getAvailableModels(),
    envVars: {
      GEMINI_API_KEY: !!process.env.GEMINI_API_KEY,
      GROQ_API_KEY: !!process.env.GROQ_API_KEY,
    }
  }
}