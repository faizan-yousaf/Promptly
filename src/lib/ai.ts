import { GoogleGenerativeAI } from '@google/generative-ai'
import Groq from 'groq-sdk'
import { getRAGContextWithFallback } from './rag-service'

// Initialize AI clients (only if API keys are available)
const gemini = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;
const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null;

// Debug: Log all environment variables for troubleshooting
console.log('🔍 Environment Variables Debug:');
console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? 'Set' : 'Not set');
console.log('GROQ_API_KEY:', process.env.GROQ_API_KEY ? 'Set' : 'Not set');

export type AIModel = 'gemini' | 'groq' | 'chatgpt' | 'claude' | 'perplexity' | 'dalle' | 'midjourney' | 'stable-diffusion' | 'bolt.new' | 'v0.dev' | 'lovable' | 'trae' | 'minimax' | 'cursor' | 'github-copilot' | 'replit' | 'codespaces'
export type PromptStyle = 'structured' | 'creative' | 'analytical' | 'concise'
export type RoleType = 'developer' | 'marketer' | 'writer' | 'researcher' | 'entrepreneur' | 'student'

export interface PromptRequest {
  prompt: string
  model: AIModel
  style: PromptStyle
  role: RoleType
  agentMode: boolean
  language: string
  format?: 'text' | 'json' | 'xml'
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

// Prompt Engineering Techniques
const promptEngineeringTechniques = {
  RISE: {
    name: 'RISE (Role, Input, Specificity, Examples)',
    description: 'Structured approach with Role definition, Input clarification, Specificity requirements, and Example provision.',
    template: 'Role: [Define the AI\'s role]\nInput: [Specify the input format/type]\nSpecificity: [Detail the level of detail required]\nExamples: [Provide examples of expected output]'
  },
  RTS: {
    name: 'RTS (Role, Task, Style)',
    description: 'Clear role definition, specific task description, and style guidelines.',
    template: 'Role: [AI\'s role and expertise]\nTask: [Specific task to accomplish]\nStyle: [Tone, format, and style requirements]'
  },
  COSTAR: {
    name: 'COSTAR (Context, Objective, Style, Tone, Audience, Response)',
    description: 'Comprehensive framework covering all aspects of prompt design.',
    template: 'Context: [Background information]\nObjective: [What you want to achieve]\nStyle: [Format and structure]\nTone: [Emotional tone]\nAudience: [Target audience]\nResponse: [Expected response format]'
  },
  PECR: {
    name: 'PECR (Purpose, Examples, Constraints, Requirements)',
    description: 'Purpose-driven approach with examples, constraints, and clear requirements.',
    template: 'Purpose: [What you want to accomplish]\nExamples: [Sample inputs/outputs]\nConstraints: [Limitations and boundaries]\nRequirements: [Specific requirements]'
  }
}

// Role context for prompt engineering
const roleContexts = {
  developer: 'You are a prompt engineering expert specializing in technical and development prompts. Focus on creating precise, actionable prompts for coding, debugging, and software development tasks.',
  marketer: 'You are a prompt engineering expert specializing in marketing and business prompts. Focus on creating persuasive, audience-targeted prompts for campaigns, content, and business strategies.',
  writer: 'You are a prompt engineering expert specializing in creative writing prompts. Focus on creating engaging, inspiring prompts for storytelling, content creation, and creative projects.',
  researcher: 'You are a prompt engineering expert specializing in research and analytical prompts. Focus on creating systematic, thorough prompts for data analysis, investigation, and academic work.',
  entrepreneur: 'You are a prompt engineering expert specializing in business and strategy prompts. Focus on creating strategic, growth-oriented prompts for business planning and leadership.',
  student: 'You are a prompt engineering expert specializing in educational prompts. Focus on creating learning-focused, structured prompts for academic and educational purposes.'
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

// Function to select the most appropriate prompt engineering technique based on user input
function selectPromptEngineeringTechnique(userPrompt: string): string {
  const prompt = userPrompt.toLowerCase()
  
  // Enhanced keywords that suggest different techniques
  const riseKeywords = ['code', 'function', 'documentation', 'technical', 'development', 'programming', 'debug', 'api', 'database', 'algorithm', 'system', 'architecture', 'framework', 'library', 'module', 'class', 'method', 'variable', 'loop', 'condition', 'error', 'exception', 'test', 'unit', 'integration', 'deployment', 'server', 'client', 'frontend', 'backend', 'fullstack', 'mobile', 'web', 'app', 'application']
  
  const rtsKeywords = ['write', 'create', 'generate', 'content', 'article', 'blog', 'story', 'creative', 'marketing', 'copy', 'email', 'letter', 'proposal', 'report', 'document', 'script', 'dialogue', 'conversation', 'message', 'post', 'social', 'media', 'advertisement', 'campaign', 'brand', 'voice', 'tone', 'style', 'narrative', 'plot', 'character', 'scene', 'description', 'summary', 'review', 'analysis', 'opinion', 'perspective', 'viewpoint']
  
  const costarKeywords = ['analyze', 'research', 'investigate', 'study', 'comprehensive', 'detailed', 'thorough', 'audience', 'target', 'market', 'customer', 'user', 'demographic', 'psychographic', 'behavior', 'preference', 'need', 'pain', 'point', 'solution', 'problem', 'challenge', 'opportunity', 'trend', 'pattern', 'insight', 'finding', 'conclusion', 'recommendation', 'strategy', 'approach', 'methodology', 'framework', 'model', 'theory', 'hypothesis', 'experiment', 'survey', 'interview', 'focus', 'group', 'data', 'statistics', 'metrics', 'kpi', 'performance', 'evaluation', 'assessment']
  
  const pecrKeywords = ['specific', 'constraint', 'requirement', 'purpose', 'goal', 'objective', 'limit', 'boundary', 'deadline', 'budget', 'resource', 'time', 'scope', 'quality', 'standard', 'criteria', 'condition', 'rule', 'policy', 'guideline', 'procedure', 'process', 'workflow', 'step', 'phase', 'stage', 'milestone', 'deliverable', 'output', 'result', 'outcome', 'success', 'failure', 'risk', 'mitigation', 'contingency', 'backup', 'alternative', 'option', 'choice', 'decision', 'priority', 'importance', 'urgency', 'critical', 'essential', 'mandatory', 'optional', 'flexible', 'rigid', 'strict', 'loose']
  
  // Count matches for each technique with weighted scoring
  const riseScore = riseKeywords.filter(keyword => prompt.includes(keyword)).length * 1.2 // Slight boost for technical content
  const rtsScore = rtsKeywords.filter(keyword => prompt.includes(keyword)).length * 1.0 // Base weight
  const costarScore = costarKeywords.filter(keyword => prompt.includes(keyword)).length * 1.1 // Boost for analytical content
  const pecrScore = pecrKeywords.filter(keyword => prompt.includes(keyword)).length * 1.3 // Higher boost for specific requirements
  
  // Additional context-based scoring
  if (prompt.includes('image') || prompt.includes('visual') || prompt.includes('picture') || prompt.includes('photo') || prompt.includes('art') || prompt.includes('design')) {
    // For image-related prompts, prefer RTS or PECR
    return Math.random() > 0.5 ? 'RTS' : 'PECR'
  }
  
  if (prompt.includes('email') || prompt.includes('message') || prompt.includes('communication')) {
    // For communication prompts, prefer COSTAR for audience targeting
    return 'COSTAR'
  }
  
  if (prompt.includes('code') || prompt.includes('programming') || prompt.includes('technical')) {
    // For technical prompts, prefer RISE
    return 'RISE'
  }
  
  // Return the technique with the highest score, defaulting to RTS for general requests
  const scores = [
    { technique: 'RISE', score: riseScore },
    { technique: 'RTS', score: rtsScore },
    { technique: 'COSTAR', score: costarScore },
    { technique: 'PECR', score: pecrScore }
  ]
  
  const bestMatch = scores.reduce((prev, current) => 
    (prev.score > current.score) ? prev : current
  )
  
  // If no clear match, use intelligent default based on prompt length and complexity
  if (bestMatch.score === 0) {
    if (prompt.length < 50) return 'RTS' // Short prompts -> RTS
    if (prompt.includes('?') && prompt.split(' ').length > 10) return 'COSTAR' // Complex questions -> COSTAR
    if (prompt.includes('for') && prompt.includes('to')) return 'PECR' // Purpose-driven -> PECR
    return 'RTS' // Default fallback
  }
  
  return bestMatch.technique
}

// Build enhanced prompt with prompt engineering techniques and RAG context
function buildEnhancedPrompt(request: PromptRequest, ragContext?: string[]): string {
  const { prompt, style, role, language, format } = request
  
  const roleContext = roleContexts[role]
  const langInstruction = languageInstructions[language as keyof typeof languageInstructions] || languageInstructions.en
  
  // Select appropriate prompt engineering technique based on the user's request
  const technique = selectPromptEngineeringTechnique(prompt)
  
  // Style-specific instructions
  const styleInstructions = {
    structured: 'Focus on creating well-organized, systematic prompts with clear sections and logical flow.',
    creative: 'Emphasize innovative approaches and creative thinking in your prompt design.',
    analytical: 'Prioritize detailed analysis, data-driven approaches, and thorough investigation in your prompts.',
    concise: 'Create clear, direct prompts that get to the point efficiently without unnecessary complexity.'
  }

  // Format-specific instructions
  let formatInstructions = ''
  if (format === 'json') {
    formatInstructions = `

## IMPORTANT: Response Format Requirement
You MUST generate the "Generated Professional Prompt" section as a complete, structured JSON object that users can copy and paste directly into other AI models. The JSON should contain the actual prompt structure with all necessary fields for optimal AI performance.

DO NOT wrap existing text in JSON - CREATE a proper JSON prompt structure.

The generated JSON should be a complete, actionable prompt that users can directly copy and paste into ChatGPT, Claude, Gemini, or any other AI model to get better results.

Example JSON structure for the prompt section:
{
  "role": "AI Assistant",
  "task": "Specific task description",
  "context": "Background information and context",
  "requirements": ["requirement1", "requirement2", "requirement3"],
  "constraints": ["constraint1", "constraint2"],
  "examples": ["example1", "example2"],
  "output_format": "Expected output format",
  "tone": "Desired tone and style",
  "audience": "Target audience",
  "success_criteria": ["criteria1", "criteria2"]
}

Other sections should remain in plain text.`
  } else if (format === 'xml') {
    formatInstructions = `

## IMPORTANT: Response Format Requirement
You MUST generate the "Enhanced Prompt" section as a complete, structured XML document that users can copy and paste directly into other AI models. The XML should contain the actual prompt structure with all necessary fields for optimal AI performance.

DO NOT wrap existing text in XML - CREATE a proper XML prompt structure.

The generated XML should be a complete, actionable prompt that users can directly copy and paste into ChatGPT, Claude, Gemini, or any other AI model to get better results.

Example XML structure for the prompt section:
<?xml version="1.0" encoding="UTF-8"?>
<prompt>
  <role>AI Assistant</role>
  <task>Specific task description</task>
  <context>Background information and context</context>
  <requirements>
    <requirement>requirement1</requirement>
    <requirement>requirement2</requirement>
    <requirement>requirement3</requirement>
  </requirements>
  <constraints>
    <constraint>constraint1</constraint>
    <constraint>constraint2</constraint>
  </constraints>
  <examples>
    <example>example1</example>
    <example>example2</example>
  </examples>
  <output_format>Expected output format</output_format>
  <tone>Desired tone and style</tone>
  <audience>Target audience</audience>
  <success_criteria>
    <criteria>criteria1</criteria>
    <criteria>criteria2</criteria>
  </success_criteria>
</prompt>

Other sections should remain in plain text.`
  }

  // RAG context integration
  let ragContextSection = ''
  if (ragContext && ragContext.length > 0) {
    ragContextSection = `

## Relevant Knowledge Base Context:
The following information from our knowledge base may be relevant to your request:
${ragContext.map((ctx, index) => `${index + 1}. ${ctx}`).join('\n\n')}

Use this context to provide more accurate and informed prompt engineering advice. If the context doesn't seem relevant, you can ignore it and proceed with your standard analysis.`
  }
  
  return `You are an expert prompt engineer with deep knowledge of advanced prompt engineering techniques. Your mission is to transform user requests into professional, highly effective prompts that can be used with any AI model.

${roleContext}

${langInstruction}

${styleInstructions[style]}${ragContextSection}

## Your Task:
Analyze the user's request and create a professional prompt using the most appropriate prompt engineering technique. The user wants to generate prompts for their own use with other AI models.

## Available Prompt Engineering Techniques:
${Object.entries(promptEngineeringTechniques).map(([key, tech]) => 
  `**${tech.name}**: ${tech.description}`
).join('\n')}

## Instructions:
1. Analyze the user's request to understand their intent
2. Select the most appropriate prompt engineering technique (RISE, RTS, COSTAR, or PECR)
3. Create a professional, well-structured prompt using the selected technique
4. Provide the prompt in a clear, copy-paste ready format
5. Include a brief explanation of why you chose that technique
6. Suggest any additional tips for using the generated prompt effectively${formatInstructions}

## User Request: ${prompt}

## Your Response Format:
Please structure your response with the following sections:

## Selected Technique
[Technique Name]

## Why This Technique
[Brief explanation of why this technique was chosen]

## Enhanced Prompt
[Your professionally crafted prompt here - ${format === 'json' ? 'FORMAT AS JSON' : format === 'xml' ? 'FORMAT AS XML' : 'Plain text'}]

## Usage Tips
[Additional advice for effective use]

Make sure each section is clearly separated and well-formatted. Do not include any analysis steps or lengthy explanations - keep it concise and focused.`
}

// Agent mode prompt refinement for prompt engineering
function buildAgentPrompt(request: PromptRequest, ragContext?: string[]): string {
  const basePrompt = buildEnhancedPrompt(request, ragContext)
  
  return `You are an advanced AI agent specializing in prompt engineering with multi-step reasoning capabilities. Your task is to analyze user requests and create professional prompts using advanced techniques.

## Multi-Step Analysis Process:
1. **Request Analysis**: Deeply analyze the user's request to understand their intent and goals
2. **Technique Selection**: Evaluate which prompt engineering technique (RISE, RTS, COSTAR, PECR) best fits the request
3. **Context Assessment**: Consider the user's role, target audience, and desired outcome
4. **Prompt Construction**: Build a professional, structured prompt using the selected technique
5. **Quality Assurance**: Review the generated prompt for clarity, effectiveness, and completeness
6. **Optimization**: Provide additional tips and suggestions for optimal usage

${basePrompt}

## Response Structure:
Please structure your response with the following sections:

## Selected Technique
[Technique Name]

## Why This Technique
[Brief explanation of why this technique was chosen]

## Enhanced Prompt
[Your professionally crafted prompt${request.format === 'json' ? ' - GENERATE AS COMPLETE JSON STRUCTURE' : request.format === 'xml' ? ' - GENERATE AS COMPLETE XML STRUCTURE' : ''}]

## Usage Tips
[Additional advice for effective use]

Make sure each section is clearly separated and well-formatted. Do not include any analysis steps or lengthy explanations - keep it concise and focused.`
}

// Gemini API call with RAG context support
export async function callGemini(request: PromptRequest, ragContext?: string[]): Promise<PromptResponse> {
  if (!gemini) {
    throw new Error('Gemini API key not configured');
  }
  
  const startTime = Date.now()
  
  try {
    const model = gemini.getGenerativeModel({ model: 'gemini-1.5-flash' })
    const prompt = request.agentMode ? buildAgentPrompt(request, ragContext) : buildEnhancedPrompt(request, ragContext)
    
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

// Groq API call with RAG context support
export async function callGroq(request: PromptRequest, ragContext?: string[]): Promise<PromptResponse> {
  if (!groq) {
    throw new Error('Groq API key not configured');
  }
  
  const startTime = Date.now()
  
  try {
    const prompt = request.agentMode ? buildAgentPrompt(request, ragContext) : buildEnhancedPrompt(request, ragContext)
    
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
        model: 'llama-3.3-70b-versatile',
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
  
  // Add all supported models (they will use fallback to available APIs)
  available.push('chatgpt', 'claude', 'perplexity', 'dalle', 'midjourney', 'stable-diffusion')
  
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

// Enhanced AI function with RAG-first logic and robust fallback mechanism
export async function generatePromptResponse(request: PromptRequest): Promise<PromptResponse> {
  const availableModels = getAvailableModels()
  
  if (availableModels.length === 0) {
    throw new Error('No AI models are configured. Please check your API keys.')
  }
  
  // RAG-First Logic: Try to get context from RAG system first
  let ragContext: string[] = []
  let ragSource: 'rag' | 'fallback' = 'fallback'
  let ragError: string | undefined = undefined
  
  try {
    console.log('🔍 Attempting RAG context retrieval...')
    const ragResult = await getRAGContextWithFallback(request.prompt, 3)
    ragContext = ragResult.context
    ragSource = ragResult.source
    ragError = ragResult.error
    
    if (ragSource === 'rag' && ragContext.length > 0) {
      console.log(`✅ RAG found ${ragContext.length} relevant documents, using context-aware generation`)
    } else {
      console.log(`⚠️ RAG fallback: ${ragError || 'No relevant context found'}, using direct LLM generation`)
    }
  } catch (error) {
    console.log('❌ RAG service unavailable, using direct LLM generation:', error instanceof Error ? error.message : 'Unknown error')
    ragSource = 'fallback'
    ragError = error instanceof Error ? error.message : 'RAG service unavailable'
  }
  
  // Define model priority order for fallbacks
  const modelPriority = ['gemini', 'groq', 'chatgpt', 'claude', 'perplexity'] as const
  const prioritizedModels = modelPriority.filter(model => availableModels.includes(model))
  
  // If no prioritized models are available, use any available model
  const modelsToTry = prioritizedModels.length > 0 ? prioritizedModels : availableModels
  
  // Try the requested model first if it's available
  if (availableModels.includes(request.model)) {
    try {
      console.log(`🤖 Attempting primary model: ${request.model}${ragSource === 'rag' ? ' (with RAG context)' : ' (direct generation)'}`)
      
      let result: PromptResponse
      switch (request.model) {
        case 'gemini':
          result = await retryWithBackoff(() => callGemini(request, ragContext))
          break
        case 'groq':
          result = await retryWithBackoff(() => callGroq(request, ragContext))
          break
        case 'chatgpt':
        case 'claude':
        case 'perplexity':
        case 'dalle':
        case 'midjourney':
        case 'stable-diffusion':
          // For now, use Groq as fallback for unsupported models
          console.log(`Model ${request.model} not yet implemented, using Groq as fallback`)
          result = await retryWithBackoff(() => callGroq(request, ragContext))
          break
        default:
          throw new Error(`Unsupported model: ${request.model}`)
      }
      
      // Add RAG metadata to response (for debugging/logging)
      if (ragSource === 'rag') {
        console.log(`✅ Primary model ${request.model} succeeded with RAG context (${ragContext.length} docs)`)
      } else {
        console.log(`✅ Primary model ${request.model} succeeded with direct generation`)
      }
      
      return result
      
    } catch (error) {
      console.warn(`Primary model ${request.model} failed:`, error instanceof Error ? error.message : 'Unknown error')
      
      // Try fallback models in priority order
      for (const fallbackModel of modelsToTry) {
        if (fallbackModel === request.model) continue
        
        try {
          console.log(`🔄 Trying fallback model: ${fallbackModel}${ragSource === 'rag' ? ' (with RAG context)' : ' (direct generation)'}`)
          
          const fallbackRequest = { ...request, model: fallbackModel }
          let result: PromptResponse
          
          switch (fallbackModel) {
            case 'gemini':
              result = await retryWithBackoff(() => callGemini(fallbackRequest, ragContext))
              break
            case 'groq':
              result = await retryWithBackoff(() => callGroq(fallbackRequest, ragContext))
              break
            case 'chatgpt':
            case 'claude':
            case 'perplexity':
            case 'dalle':
            case 'midjourney':
            case 'stable-diffusion':
              // For now, use Groq as fallback for unsupported models
              result = await retryWithBackoff(() => callGroq(fallbackRequest, ragContext))
              break
            default:
              continue
          }
          
          // Mark as fallback response (but don't expose this to user)
          result.fallbackUsed = true
          result.fallbackReason = `Primary model ${request.model} failed, used ${fallbackModel} as fallback`
          
          if (ragSource === 'rag') {
            console.log(`✅ Fallback successful with ${fallbackModel} (RAG context: ${ragContext.length} docs)`)
          } else {
            console.log(`✅ Fallback successful with ${fallbackModel} (direct generation)`)
          }
          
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
        console.log(`🔄 Requested model ${request.model} not available, trying ${model}${ragSource === 'rag' ? ' (with RAG context)' : ' (direct generation)'}`)
        
        const fallbackRequest = { ...request, model }
        let result: PromptResponse
        
        switch (model) {
          case 'gemini':
            result = await retryWithBackoff(() => callGemini(fallbackRequest, ragContext))
            break
          case 'groq':
            result = await retryWithBackoff(() => callGroq(fallbackRequest, ragContext))
            break
          case 'chatgpt':
          case 'claude':
          case 'perplexity':
          case 'dalle':
          case 'midjourney':
          case 'stable-diffusion':
            // For now, use Groq as fallback for unsupported models
            result = await retryWithBackoff(() => callGroq(fallbackRequest, ragContext))
            break
          default:
            continue
        }
        
        // Mark as fallback response (but don't expose this to user)
        result.fallbackUsed = true
        result.fallbackReason = `Requested model ${request.model} not available, used ${model} instead`
        
        if (ragSource === 'rag') {
          console.log(`✅ Successfully used ${model} as alternative (RAG context: ${ragContext.length} docs)`)
        } else {
          console.log(`✅ Successfully used ${model} as alternative (direct generation)`)
        }
        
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
        model: 'llama-3.3-70b-versatile',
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