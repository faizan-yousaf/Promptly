'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import Logo from '@/components/Logo';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { 
  Send, 
  Plus, 
  Trash2, 
  Download, 
  Settings, 
  MessageSquare, 
  Sparkles,
  Bot,
  User,
  ChevronDown,
  Zap,
  Code,
  FileText,
  Brain,
  Globe,
  Palette,
  Menu,
  X,
  Share2,
  MoreVertical,
  Mic,
  MicOff,
  Volume2,
  Search,
  Image,
  Database
} from 'lucide-react';

type Role = 'developer' | 'marketer' | 'writer' | 'researcher' | 'entrepreneur' | 'student';
type OutputFormat = 'text' | 'json' | 'xml';
type ResponseLength = 'short' | 'medium' | 'long';
type TuningOption = 'creative' | 'balanced' | 'precise';
type AIModel = 'chatgpt' | 'claude' | 'gemini' | 'groq' | 'qwen' | 'perplexity' | 'anthropic' | 'openai' | 'mistral' | 'llama' | 'codellama' | 'phind' | 'poe' | 'bard' | 'bing' | 'duckduckgo' | 'bolt.new' | 'v0.dev' | 'lovable' | 'trae' | 'minimax' | 'cursor' | 'github-copilot' | 'replit' | 'codespaces' | 'dalle' | 'midjourney' | 'stable-diffusion' | 'leonardo' | 'runway' | 'pika' | 'sora' | 'firefly';

interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  role?: Role;
  format?: OutputFormat;
  length?: ResponseLength;
  tuning?: TuningOption;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  lastMessage: Date;
}

export default function ChatPage() {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  
  const [inputValue, setInputValue] = useState('');
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  
  // Voice input states
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognition, setRecognition] = useState<any>(null);
  
  // Configuration states
  const [selectedRole, setSelectedRole] = useState<Role>('developer');
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('text');
  const [responseLength, setResponseLength] = useState<ResponseLength>('medium');
  const [tuningOption, setTuningOption] = useState<TuningOption>('balanced');
  const [selectedModel, setSelectedModel] = useState<AIModel>('groq');
  
  // RAG functionality
  const [useRAG, setUseRAG] = useState(false);
  
  // Client-side only state to prevent hydration mismatch
  const [isClient, setIsClient] = useState(false);
  
  // UI states
  const [showRoleSelector, setShowRoleSelector] = useState(false);
  const [showFormatSelector, setShowFormatSelector] = useState(false);
  const [showLengthSelector, setShowLengthSelector] = useState(false);
  const [showTuningSelector, setShowTuningSelector] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [showChatMenu, setShowChatMenu] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const formatDropdownRef = useRef<HTMLDivElement>(null);
  const lengthDropdownRef = useRef<HTMLDivElement>(null);
  const tuningDropdownRef = useRef<HTMLDivElement>(null);

  // Set client-side flag to prevent hydration mismatch
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Initialize speech recognition
  useEffect(() => {
    if (isClient && typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onstart = () => {
        setIsRecording(true);
        setTranscript('');
      };
      
      recognitionInstance.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        setTranscript(finalTranscript + interimTranscript);
      };
      
      recognitionInstance.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
        setIsListening(false);
      };
      
      recognitionInstance.onend = () => {
        setIsRecording(false);
        if (isListening) {
          // Restart if still listening
          recognitionInstance.start();
        }
      };
      
      setRecognition(recognitionInstance);
    }
  }, [isListening]);

  // Check authentication
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push('/sign-in');
    }
  }, [isLoaded, isSignedIn, router]);

  // Load chat sessions from localStorage on component mount
  useEffect(() => {
    if (isClient) {
      const savedSessions = localStorage.getItem('chatSessions');
      if (savedSessions) {
        try {
          const parsedSessions = JSON.parse(savedSessions);
          // Convert date strings back to Date objects
          const sessionsWithDates = parsedSessions.map((session: any) => ({
            ...session,
            createdAt: new Date(session.createdAt),
            lastMessage: new Date(session.lastMessage),
            messages: session.messages.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp)
            }))
          }));
          setChatSessions(sessionsWithDates);
        } catch (error) {
          console.error('Error loading chat sessions:', error);
        }
      }
    }
  }, [isClient]);

  // Save chat sessions to localStorage whenever they change
  useEffect(() => {
    if (isClient) {
      if (chatSessions.length > 0) {
        localStorage.setItem('chatSessions', JSON.stringify(chatSessions));
      } else {
        localStorage.removeItem('chatSessions');
      }
    }
  }, [chatSessions, isClient]);

  useEffect(() => {
    scrollToBottom();
  }, [currentSession?.messages]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      
      // Check if click is outside all dropdown containers
      const isOutsideDropdowns = !target.closest('.dropdown-container');
      const isOutsideChatMenu = !target.closest('[data-chat-menu]');
      
      if (isOutsideDropdowns) {
        setShowRoleSelector(false);
        setShowFormatSelector(false);
        setShowLengthSelector(false);
        setShowTuningSelector(false);
      }
      
      if (isOutsideChatMenu) {
        setShowChatMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Voice input functions
  const startListening = () => {
    if (recognition && !isRecording) {
      setIsListening(true);
      recognition.start();
    }
  };

  const stopListening = () => {
    if (recognition) {
      setIsListening(false);
      recognition.stop();
      if (transcript.trim()) {
        setInputValue(transcript.trim());
        setTranscript('');
      }
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Show loading state while checking authentication
  if (!isLoaded || !isSignedIn) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0ea5e9] mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date(),
      lastMessage: new Date(),
    };
    setCurrentSession(newSession);
    setChatSessions(prev => [newSession, ...prev]);
    setSidebarOpen(false);
  };

  const generateSessionTitle = (firstMessage: string): string => {
    return firstMessage.length > 30 
      ? firstMessage.substring(0, 30) + '...'
      : firstMessage;
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isGenerating) return;

    let session = currentSession;
    if (!session) {
      session = {
        id: Date.now().toString(),
        title: generateSessionTitle(inputValue),
        messages: [],
        createdAt: new Date(),
        lastMessage: new Date(),
      };
      setCurrentSession(session);
      setChatSessions(prev => [session!, ...prev]);
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputValue,
      isUser: true,
      timestamp: new Date(),
      role: selectedRole,
      format: outputFormat,
      length: responseLength,
      tuning: tuningOption,
    };

    const updatedSession = {
      ...session,
      messages: [...session.messages, userMessage],
      lastMessage: new Date(),
      title: session.messages.length === 0 ? generateSessionTitle(inputValue) : session.title,
    };

    setCurrentSession(updatedSession);
    setChatSessions(prev => prev.map(s => s.id === session!.id ? updatedSession : s));
    setInputValue('');
    setIsGenerating(true);
    setIsTyping(true);

    try {
      // Simulate typing delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Choose API endpoint based on RAG setting
      const endpoint = useRAG ? '/api/rag' : '/api/generate-prompt';
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userInput: inputValue,
          model: selectedModel,
          style: tuningOption === 'creative' ? 'creative' : tuningOption === 'precise' ? 'analytical' : 'structured',
          role: selectedRole,
          language: 'en',
          agentMode: false,
          useRAG: useRAG,
          format: outputFormat
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Response Error:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText
        });
        throw new Error(`Failed to generate response: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: parseAndFormatResponse(data.prompt || data.response, outputFormat),
        isUser: false,
        timestamp: new Date(),
      };

      const finalSession = {
        ...updatedSession,
        messages: [...updatedSession.messages, aiMessage],
        lastMessage: new Date(),
      };

      setCurrentSession(finalSession);
      setChatSessions(prev => prev.map(s => s.id === session!.id ? finalSession : s));
    } catch (error) {
      console.error('Error generating response:', error);
      const errorContent = error instanceof Error ? error.message : 'Unknown error occurred';
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: `Sorry, I encountered an error generating a response: ${errorContent}. Please check your API keys and try again.`,
        isUser: false,
        timestamp: new Date(),
      };

      const errorSession = {
        ...updatedSession,
        messages: [...updatedSession.messages, errorMessage],
        lastMessage: new Date(),
      };

      setCurrentSession(errorSession);
      setChatSessions(prev => prev.map(s => s.id === session!.id ? errorSession : s));
    } finally {
      setIsGenerating(false);
      setIsTyping(false);
    }
  };

  const formatAsJSON = (content: string) => {
    try {
      // Check if content is already JSON to avoid double-formatting
      if (content.trim().startsWith('{') || content.trim().startsWith('[')) {
        try {
          // Try to parse and re-format with proper indentation
          const parsed = JSON.parse(content);
          return JSON.stringify(parsed, null, 2);
        } catch {
          // If parsing fails, treat as regular content
        }
      }

      // Create a comprehensive JSON response with proper structure
      const responseData = {
        response: content,
        metadata: {
          timestamp: new Date().toISOString(),
          format: "json",
          version: "1.0",
          encoding: "UTF-8",
          generator: "Promptly AI Assistant",
          contentType: "text/plain"
        },
        status: {
          success: true,
          message: "Response generated successfully",
          code: 200
        },
        info: {
          wordCount: content.split(/\s+/).length,
          characterCount: content.length,
          language: "en"
        }
      };
      
      // Use 2-space indentation for better readability
      return JSON.stringify(responseData, null, 2);
    } catch (error) {
      // Fallback to simple format if complex formatting fails
      return JSON.stringify({ 
        response: content, 
        error: "Formatting failed", 
        fallback: true 
      }, null, 2);
    }
  };

  const formatAsXML = (content: string) => {
    try {
      // Check if content is already XML to avoid double-formatting
      if (content.trim().startsWith('<?xml') || content.trim().startsWith('<')) {
        return content; // Return as-is if already XML
      }

      // Create a well-structured XML response with proper formatting
      const escapedContent = content.replace(/[<>&]/g, (match) => {
        switch (match) {
          case '<': return '&lt;';
          case '>': return '&gt;';
          case '&': return '&amp;';
          default: return match;
        }
      });

      // Format with proper indentation and structure following XML best practices
      return `<?xml version="1.0" encoding="UTF-8"?>
<response xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <header>
    <timestamp>${new Date().toISOString()}</timestamp>
    <format>xml</format>
    <version>1.0</version>
    <encoding>UTF-8</encoding>
    <generator>Promptly AI Assistant</generator>
  </header>
  <content>
    <text>${escapedContent}</text>
  </content>
  <status>
    <success>true</success>
    <message>Response generated successfully</message>
    <code>200</code>
  </status>
</response>`;
    } catch (error) {
      // Fallback to simple XML if complex formatting fails
      return `<?xml version="1.0" encoding="UTF-8"?>
<response>
  <content>${content.replace(/[<>&]/g, (match) => {
    switch (match) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      default: return match;
    }
  })}</content>
  <timestamp>${new Date().toISOString()}</timestamp>
</response>`;
    }
  };

  // Utility function to validate and beautify content
  const validateAndBeautify = (content: string, format: OutputFormat) => {
    try {
      if (format === 'json') {
        // Try to parse and re-format JSON for better readability
        const parsed = JSON.parse(content);
        return JSON.stringify(parsed, null, 2);
      } else if (format === 'xml') {
        // For XML, we'll return as-is since XML formatting is more complex
        return content;
      }
      return content;
    } catch {
      return content; // Return original content if validation fails
    }
  };

  // Enhanced content processing for better formatting
  const processContentForFormat = (content: string, format: OutputFormat) => {
    // Remove extra whitespace and normalize line breaks
    const normalizedContent = content.trim().replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    
    // Handle code blocks and preserve formatting
    if (normalizedContent.includes('```')) {
      return normalizedContent; // Preserve markdown code blocks
    }
    
    // Handle special characters and ensure proper escaping
    if (format === 'xml') {
      return normalizedContent.replace(/[<>&]/g, (match) => {
        switch (match) {
          case '<': return '&lt;';
          case '>': return '&gt;';
          case '&': return '&amp;';
          default: return match;
        }
      });
    }
    
    return normalizedContent;
  };

  // Smart content detection and formatting
  const smartFormatContent = (content: string, format: OutputFormat) => {
    // Detect if content is already in the target format
    if (format === 'json' && (content.trim().startsWith('{') || content.trim().startsWith('['))) {
      try {
        const parsed = JSON.parse(content);
        return JSON.stringify(parsed, null, 2);
      } catch {
        // If parsing fails, format as new JSON
      }
    }
    
    if (format === 'xml' && (content.trim().startsWith('<?xml') || content.trim().startsWith('<'))) {
      return content; // Return as-is if already XML
    }
    
    // Apply appropriate formatting
    switch (format) {
      case 'json':
        return formatAsJSON(content);
      case 'xml':
        return formatAsXML(content);
      default:
        return processContentForFormat(content, format);
    }
  };

  // Extract a specific section from the AI response
  const extractSection = (content: string, sectionName: string): string | null => {
    // Try multiple patterns for section extraction
    const patterns = [
      // Pattern 1: **Section Name:** content
      new RegExp(`\\*\\*${sectionName}\\*\\*:?\\s*([\\s\\S]*?)(?=\\*\\*|$)`, 'i'),
      // Pattern 2: Section Name: content
      new RegExp(`${sectionName}:\\s*([\\s\\S]*?)(?=\\n\\s*[A-Z]|$)`, 'i'),
      // Pattern 3: ## Section Name content
      new RegExp(`##\\s*${sectionName}\\s*\\n([\\s\\S]*?)(?=##|$)`, 'i'),
      // Pattern 4: # Section Name content
      new RegExp(`#\\s*${sectionName}\\s*\\n([\\s\\S]*?)(?=#|$)`, 'i'),
      // Pattern 5: Section Name (without colon) followed by content
      new RegExp(`${sectionName}\\s+([\\s\\S]*?)(?=\\n\\s*[A-Z]|$)`, 'i'),
      // Pattern 6: Section Name with different formatting variations
      new RegExp(`\\*${sectionName}\\*:?\\s*([\\s\\S]*?)(?=\\*|$)`, 'i'),
      // Pattern 7: Section Name with underscores
      new RegExp(`__${sectionName}__:?\\s*([\\s\\S]*?)(?=__|$)`, 'i'),
      // Pattern 8: Section Name with different spacing
      new RegExp(`${sectionName}\\s*:?\\s*([\\s\\S]*?)(?=\\n\\s*[A-Z]|$)`, 'i'),
      // Pattern 9: Section Name with brackets
      new RegExp(`\\[${sectionName}\\]:?\\s*([\\s\\S]*?)(?=\\n\\s*[A-Z]|$)`, 'i'),
      // Pattern 10: Section Name with parentheses
      new RegExp(`\\(${sectionName}\\):?\\s*([\\s\\S]*?)(?=\\n\\s*[A-Z]|$)`, 'i')
    ];
    
    for (const pattern of patterns) {
      const match = content.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    
    return null;
  };

  // Parse AI response and format only the prompt section
  const parseAndFormatResponse = (aiResponse: string, outputFormat: OutputFormat) => {
    try {
      console.log('Parsing AI response for sections...');
      
      // Extract different sections from the AI response
      const sections = {
        technique: extractSection(aiResponse, "Selected Technique"),
        whyTechnique: extractSection(aiResponse, "Why This Technique"),
        prompt: extractSection(aiResponse, "Generated Professional Prompt"),
        tips: extractSection(aiResponse, "Useful Tips")
      };
      
      console.log('Extracted sections:', sections);
      
      // If we found structured sections, format only the prompt
      if (sections.prompt) {
        console.log('Found prompt section, formatting as:', outputFormat);
        const formattedPrompt = formatSection(sections.prompt, outputFormat);
        const reconstructed = reconstructResponse(sections, formattedPrompt);
        console.log('Reconstructed response with formatted prompt');
        return reconstructed;
      }
      
      // If no structured sections found, apply formatting to entire content
      console.log('No structured sections found, applying full formatting');
      return smartFormatContent(aiResponse, outputFormat);
    } catch (error) {
      console.error('Error parsing response:', error);
      // Fallback to original formatting
      return smartFormatContent(aiResponse, outputFormat);
    }
  };

  // Format a specific section based on output format
  const formatSection = (content: string, format: OutputFormat): string => {
    if (!content) return '';
    
    switch (format) {
      case 'json':
        return formatAsJSON(content);
      case 'xml':
        return formatAsXML(content);
      default:
        return content;
    }
  };

  // Reconstruct the response with formatted prompt section
  const reconstructResponse = (sections: any, formattedPrompt: string): string => {
    let response = '';
    
    if (sections.technique) {
      response += `**Selected Technique:** ${sections.technique}\n\n`;
    }
    
    if (sections.whyTechnique) {
      response += `**Why This Technique:** ${sections.whyTechnique}\n\n`;
    }
    
    if (sections.prompt) {
      response += `**Generated Professional Prompt:**\n${formattedPrompt}\n\n`;
    }
    
    if (sections.tips) {
      response += `**Useful Tips:** ${sections.tips}`;
    }
    
    return response.trim();
  };

  const deleteSession = (sessionId: string) => {
    setChatSessions(prev => {
      const updatedSessions = prev.filter(s => s.id !== sessionId);
      // Update localStorage
      if (updatedSessions.length === 0) {
        localStorage.removeItem('chatSessions');
      } else {
        localStorage.setItem('chatSessions', JSON.stringify(updatedSessions));
      }
      return updatedSessions;
    });
    if (currentSession?.id === sessionId) {
      setCurrentSession(null);
    }
  };

  const exportChat = (session: ChatSession) => {
    const content = session.messages
      .map(m => `${m.isUser ? 'User' : 'AI'} (${m.timestamp.toLocaleTimeString()}): ${m.content}`)
      .join('\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-${session.title}-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const shareChat = async (session: ChatSession) => {
    try {
      const content = session.messages
        .map(m => `${m.isUser ? 'User' : 'AI'}: ${m.content}`)
        .join('\n\n');
      
      if (navigator.share) {
        await navigator.share({
          title: `Chat: ${session.title}`,
          text: content,
          url: window.location.href
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(content);
        alert('Chat content copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing chat:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const roleOptions = [
    { value: 'developer', label: 'Developer', icon: Code, desc: 'Technical solutions & code' },
    { value: 'marketer', label: 'Marketer', icon: Zap, desc: 'Marketing strategies & campaigns' },
    { value: 'writer', label: 'Writer', icon: FileText, desc: 'Content creation & editing' },
    { value: 'researcher', label: 'Researcher', icon: Brain, desc: 'Analysis & investigation' },
    { value: 'entrepreneur', label: 'Entrepreneur', icon: Sparkles, desc: 'Business & startup advice' },
    { value: 'student', label: 'Student', icon: MessageSquare, desc: 'Learning & education' },
  ];

  const formatOptions = [
    { value: 'text', label: 'Plain', icon: FileText, desc: 'Standard text format' },
    { value: 'json', label: 'JSON', icon: Code, desc: 'Structured JSON format' },
    { value: 'xml', label: 'XML', icon: Code, desc: 'XML format with tags - See Anthropic docs for guidance' },
  ];

  const lengthOptions = [
    { value: 'short', label: 'Short', icon: Zap, desc: 'Brief & concise' },
    { value: 'medium', label: 'Medium', icon: FileText, desc: 'Balanced detail' },
    { value: 'long', label: 'Long', icon: MessageSquare, desc: 'Comprehensive & detailed' },
  ];

  const tuningOptions = [
    { value: 'creative', label: 'Creative', icon: Sparkles, desc: 'Innovative & original' },
    { value: 'balanced', label: 'Balanced', icon: Palette, desc: 'Practical & reliable' },
    { value: 'precise', label: 'Precise', icon: Brain, desc: 'Accurate & focused' },
  ];

  const modelOptions = [
    { value: 'chatgpt', label: 'ChatGPT', icon: MessageSquare, desc: 'OpenAI GPT model' },
    { value: 'claude', label: 'Claude', icon: Brain, desc: 'Anthropic AI model' },
    { value: 'gemini', label: 'Gemini', icon: Sparkles, desc: 'Google AI model' },
    { value: 'groq', label: 'Groq', icon: Zap, desc: 'Fast & efficient LLM' },
    { value: 'qwen', label: 'Qwen', icon: Brain, desc: 'Alibaba AI model' },
    { value: 'perplexity', label: 'Perplexity', icon: Search, desc: 'Search-enhanced AI' },
    { value: 'anthropic', label: 'Anthropic', icon: Brain, desc: 'Anthropic AI models' },
    { value: 'openai', label: 'OpenAI', icon: MessageSquare, desc: 'OpenAI models' },
    { value: 'mistral', label: 'Mistral', icon: Sparkles, desc: 'Mistral AI models' },
    { value: 'llama', label: 'Llama', icon: Brain, desc: 'Meta AI models' },
    { value: 'codellama', label: 'CodeLlama', icon: Code, desc: 'Code-focused LLM' },
    { value: 'phind', label: 'Phind', icon: Search, desc: 'AI search assistant' },
    { value: 'poe', label: 'Poe', icon: MessageSquare, desc: 'Quora AI platform' },
    { value: 'bard', label: 'Bard', icon: Sparkles, desc: 'Google Bard AI' },
    { value: 'bing', label: 'Bing', icon: Search, desc: 'Microsoft Bing AI' },
    { value: 'duckduckgo', label: 'DuckDuckGo', icon: Search, desc: 'DuckDuckGo AI' },
    { value: 'bolt.new', label: 'Bolt.new', icon: Code, desc: 'AI-powered code generation' },
    { value: 'v0.dev', label: 'v0.dev', icon: Code, desc: 'Vercel AI UI generator' },
    { value: 'lovable', label: 'Lovable', icon: Code, desc: 'AI code assistant' },
    { value: 'trae', label: 'TRAE', icon: Code, desc: 'AI coding platform' },
    { value: 'minimax', label: 'MiniMAX', icon: Code, desc: 'AI development tools' },
    { value: 'cursor', label: 'Cursor', icon: Code, desc: 'AI-powered code editor' },
    { value: 'github-copilot', label: 'GitHub Copilot', icon: Code, desc: 'AI pair programmer' },
    { value: 'replit', label: 'Replit', icon: Code, desc: 'AI coding workspace' },
    { value: 'codespaces', label: 'GitHub Codespaces', icon: Code, desc: 'Cloud development environment' },
    { value: 'dalle', label: 'DALL-E', icon: Palette, desc: 'OpenAI image generation' },
    { value: 'midjourney', label: 'Midjourney', icon: Sparkles, desc: 'Advanced image AI' },
    { value: 'stable-diffusion', label: 'Stable Diffusion', icon: Image, desc: 'Open source image AI' },
    { value: 'leonardo', label: 'Leonardo', icon: Image, desc: 'AI art generation' },
    { value: 'runway', label: 'Runway', icon: Image, desc: 'AI video generation' },
    { value: 'pika', label: 'Pika', icon: Image, desc: 'AI video creation' },
    { value: 'sora', label: 'Sora', icon: Image, desc: 'OpenAI video generation' },
    { value: 'firefly', label: 'Firefly', icon: Image, desc: 'Adobe AI generation' },
  ];

  const getCurrentOption = (type: string) => {
    switch (type) {
      case 'role':
        return roleOptions.find(opt => opt.value === selectedRole);
      case 'format':
        return formatOptions.find(opt => opt.value === outputFormat);
      case 'length':
        return lengthOptions.find(opt => opt.value === responseLength);
      case 'tuning':
        return tuningOptions.find(opt => opt.value === tuningOption);
      case 'model':
        return modelOptions.find(opt => opt.value === selectedModel);
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Navigation currentPage="chat" />
      
      <div className="flex h-screen pt-16">
        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div className={`fixed lg:static inset-y-0 left-0 z-50 lg:z-auto bg-black/80 backdrop-blur-xl border-r border-white/10 transition-all duration-300 lg:transition-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${sidebarCollapsed ? 'lg:w-16' : 'lg:w-64'}`}>
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center justify-between">
                {!sidebarCollapsed && <Logo size="sm" href="/" />}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    className="hidden lg:flex p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                  >
                    <ChevronDown className={`w-4 h-4 text-white transition-transform duration-300 ${sidebarCollapsed ? 'rotate-90' : '-rotate-90'}`} />
                  </button>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>
              <button
                onClick={createNewSession}
                className={`w-full mt-3 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-black py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 font-semibold ${sidebarCollapsed ? 'px-2' : ''}`}
              >
                <Plus className="w-4 h-4" />
                {!sidebarCollapsed && <span>New Chat</span>}
              </button>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {chatSessions.length === 0 ? (
                <div className={`text-white/40 text-sm text-center py-8 ${sidebarCollapsed ? 'hidden' : ''}`}>
                  No conversations yet
                </div>
              ) : (
                chatSessions.map((session) => (
                  <div
                    key={session.id}
                    className={`group p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                      currentSession?.id === session.id
                        ? 'bg-gradient-to-r from-cyan-400/20 to-blue-500/20 border border-cyan-400/30'
                        : 'hover:bg-white/10'
                    }`}
                    onClick={() => {
                      setCurrentSession(session);
                      setSidebarOpen(false);
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className={`flex-1 min-w-0 ${sidebarCollapsed ? 'hidden' : ''}`}>
                        <div className="text-sm font-medium text-white truncate">
                          {session.title}
                        </div>
                        <div className="text-xs text-white/60 mt-1">
                          {session.lastMessage.toLocaleDateString()}
                        </div>
                      </div>
                      {sidebarCollapsed && (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-400/20 to-blue-500/20 flex items-center justify-center">
                          <MessageSquare className="w-4 h-4 text-white/60" />
                        </div>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSession(session.id);
                        }}
                        className={`opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded transition-colors ${sidebarCollapsed ? 'hidden' : ''}`}
                      >
                        <Trash2 className="w-4 h-4 text-white/60 hover:text-red-400" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className={`flex-1 flex flex-col bg-black transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-0' : ''}`}>
          {/* Chat Header */}
          <div className="border-b border-white/10 px-4 py-3 bg-black/80 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Menu className="w-5 h-5 text-white" />
                </button>
                <h2 className="text-lg font-semibold text-white">
                  {currentSession?.title || 'New Chat'}
                </h2>
              </div>
              {currentSession && (
                <div className="flex items-center space-x-2">
                  <div className="relative" data-chat-menu>
                    <button
                      onClick={() => setShowChatMenu(!showChatMenu)}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                      title="Chat Options"
                    >
                      <MoreVertical className="w-5 h-5 text-white/60" />
                    </button>
                    
                    {/* Chat Menu Dropdown */}
                    {showChatMenu && (
                      <div className="absolute right-0 top-full mt-2 w-48 bg-black/90 backdrop-blur-xl border border-white/20 rounded-lg shadow-lg p-2 z-10">
                        <button
                          onClick={() => {
                            exportChat(currentSession);
                            setShowChatMenu(false);
                          }}
                          className="w-full flex items-center space-x-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-left"
                        >
                          <Download className="w-4 h-4 text-white/60" />
                          <span className="text-sm text-white">Export Chat</span>
                        </button>
                        <button
                          onClick={() => {
                            shareChat(currentSession);
                            setShowChatMenu(false);
                          }}
                          className="w-full flex items-center space-x-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-left"
                        >
                          <Share2 className="w-4 h-4 text-white/60" />
                          <span className="text-sm text-white">Share Chat</span>
                        </button>
                        <button
                          onClick={() => {
                            deleteSession(currentSession.id);
                            setShowChatMenu(false);
                          }}
                          className="w-full flex items-center space-x-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-left text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="text-sm">Delete Chat</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

                     {/* Messages */}
           <div className={`flex-1 overflow-y-auto px-6 py-12 space-y-6 ${currentSession?.messages.length === 0 ? 'flex items-center justify-center' : ''}`}>
             {currentSession?.messages.length === 0 ? (
               <div className="text-center max-w-md">
                 <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-cyan-400/20 to-blue-500/20 rounded-full flex items-center justify-center">
                   <Bot className="w-8 h-8 text-cyan-400" />
                 </div>
                 <h3 className="text-xl font-semibold mb-3 text-white">Welcome to Promptly</h3>
                 <p className="text-white/70 mb-6 text-sm leading-relaxed">
                   Optimize your prompts for any AI model. Select your target model and I'll help you create the perfect prompt for the best results.
                 </p>
                 
                 {/* Quick Start Suggestions */}
                 <div className="grid grid-cols-1 gap-3">
                  {[
                    "Create a React component for a landing page",
                    "Generate a marketing email for a SaaS product",
                    "Write documentation for an API endpoint",
                    "Create a blog post about AI trends"
                  ].map((suggestion, index) => (
                                         <button
                       key={index}
                       onClick={() => setInputValue(suggestion)}
                       className="p-3 text-left bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-all duration-200 text-sm text-white/80 hover:border-white/20 hover:shadow-lg"
                     >
                       {suggestion}
                     </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {currentSession?.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                  >
                                         <div className={`flex items-start space-x-3 max-w-3xl ${message.isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
                       <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                         message.isUser 
                           ? 'bg-blue-600 shadow-lg' 
                           : 'bg-gray-600 shadow-lg'
                       }`}>
                         {message.isUser ? (
                           <User className="w-4 h-4 text-white" />
                         ) : (
                           <Bot className="w-4 h-4 text-white" />
                         )}
                       </div>
                       <div className={`rounded-xl px-4 py-3 max-w-2xl shadow-lg ${
                         message.isUser
                           ? 'bg-gray-800 text-white'
                           : 'bg-gray-800 text-white'
                       }`}>
                         <div className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</div>
                       </div>
                     </div>
                  </div>
                ))}
                                 {isTyping && (
                   <div className="flex justify-start">
                     <div className="flex items-start space-x-3 max-w-3xl">
                       <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                         <Bot className="w-4 h-4 text-white" />
                       </div>
                       <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl px-3 py-2">
                         <div className="flex space-x-1">
                           <div className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce"></div>
                           <div className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                           <div className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                         </div>
                       </div>
                     </div>
                   </div>
                 )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Configuration Panel */}
          <div className="border-t border-white/10 px-6 py-4 bg-black/80 backdrop-blur-xl">
            {/* Configuration Controls Row - Single Line */}
            <div className="flex items-center space-x-3 mb-4">
              {/* Role Selector */}
              <div className="relative dropdown-container">
                <button
                  onClick={() => {
                    setShowRoleSelector(!showRoleSelector);
                    setShowFormatSelector(false);
                    setShowLengthSelector(false);
                    setShowTuningSelector(false);
                    setShowModelSelector(false);
                  }}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-all duration-200 text-sm font-medium ${
                    showRoleSelector ? 'bg-white/20 border-white/30 shadow-lg' : 'bg-white/10 border-white/20 hover:bg-white/20 hover:border-white/30'
                  }`}
                >
                  <User className="w-4 h-4 text-white/60" />
                  <span className="text-white">{getCurrentOption('role')?.label || 'Role'}</span>
                  <ChevronDown className="w-4 h-4 text-white/60" />
                </button>
                
                {/* Role Dropdown */}
                {showRoleSelector && (
                  <div className="absolute bottom-full left-0 mb-2 w-48 bg-black/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl p-2 z-50">
                    {roleOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRole(option.value as Role);
                          setShowRoleSelector(false);
                        }}
                        className={`w-full flex items-center space-x-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-left ${
                          selectedRole === option.value ? 'bg-blue-600/20 border border-blue-500/30' : ''
                        }`}
                      >
                        <option.icon className="w-4 h-4 text-white/60" />
                        <div>
                          <div className="text-sm font-medium text-white">{option.label}</div>
                          <div className="text-xs text-white/60">{option.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Model Selector */}
              <div className="relative flex-shrink-0 dropdown-container">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowRoleSelector(false);
                    setShowFormatSelector(false);
                    setShowLengthSelector(false);
                    setShowTuningSelector(false);
                    setShowModelSelector(!showModelSelector);
                  }}
                  className="flex items-center space-x-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg border border-white/20 transition-all duration-200 text-sm font-medium hover:border-white/30"
                >
                  <Code className="w-4 h-4 text-white/60" />
                  <span className="text-white">{getCurrentOption('model')?.label || 'Model'}</span>
                  <ChevronDown className="w-4 h-4 text-white/60" />
                </button>
                
                {/* Model Dropdown */}
                {showModelSelector && (
                  <div className="absolute bottom-full left-0 mb-2 w-72 max-h-80 overflow-y-auto bg-black/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl p-3 z-50">
                    <div className="text-xs font-semibold text-white/70 mb-3 px-2 uppercase tracking-wide">Popular LLMs</div>
                    <div className="grid grid-cols-1 gap-1 mb-4">
                      {['chatgpt', 'claude', 'gemini', 'groq', 'qwen'].map((model) => (
                        <button
                          key={model}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedModel(model as AIModel);
                            setShowModelSelector(false);
                          }}
                          className={`w-full flex items-center space-x-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-left ${
                            selectedModel === model ? 'bg-blue-600/20 border border-blue-500/30' : ''
                          }`}
                        >
                          <Code className="w-4 h-4 text-white/60" />
                          <div>
                            <div className="text-sm font-medium text-white">{model.charAt(0).toUpperCase() + model.slice(1)}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                    
                    <div className="text-xs font-semibold text-white/70 mb-3 px-2 uppercase tracking-wide">Coding Tools</div>
                    <div className="grid grid-cols-1 gap-1 mb-4">
                      {['bolt.new', 'v0.dev', 'lovable', 'trae', 'minimax', 'cursor', 'github-copilot', 'replit', 'codespaces'].map((model) => (
                        <button
                          key={model}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedModel(model as AIModel);
                            setShowModelSelector(false);
                          }}
                          className={`w-full flex items-center space-x-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-left ${
                            selectedModel === model ? 'bg-blue-600/20 border border-blue-500/30' : ''
                          }`}
                        >
                          <Code className="w-4 h-4 text-white/60" />
                          <div>
                            <div className="text-sm font-medium text-white">{model}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                    
                    <div className="text-xs font-semibold text-white/70 mb-3 px-2 uppercase tracking-wide">AI Models</div>
                    <div className="grid grid-cols-1 gap-1 mb-4">
                      {['perplexity', 'anthropic', 'openai', 'mistral', 'llama', 'codellama', 'phind', 'poe', 'bard', 'bing', 'duckduckgo'].map((model) => (
                        <button
                          key={model}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedModel(model as AIModel);
                            setShowModelSelector(false);
                          }}
                          className={`w-full flex items-center space-x-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-left ${
                            selectedModel === model ? 'bg-blue-600/20 border border-blue-500/30' : ''
                          }`}
                        >
                          <Code className="w-4 h-4 text-white/60" />
                          <div>
                            <div className="text-sm font-medium text-white">{model.charAt(0).toUpperCase() + model.slice(1)}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                    
                    <div className="text-xs font-semibold text-white/70 mb-3 px-2 uppercase tracking-wide">Image Generation</div>
                    <div className="grid grid-cols-1 gap-1">
                      {['dalle', 'midjourney', 'stable-diffusion', 'leonardo', 'runway', 'pika', 'sora', 'firefly'].map((model) => (
                        <button
                          key={model}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedModel(model as AIModel);
                            setShowModelSelector(false);
                          }}
                          className={`w-full flex items-center space-x-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-left ${
                            selectedModel === model ? 'bg-blue-600/20 border border-blue-500/30' : ''
                          }`}
                        >
                          <Image className="w-4 h-4 text-white/60" />
                          <div>
                            <div className="text-sm font-medium text-white">{model.charAt(0).toUpperCase() + model.slice(1)}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Length Selector */}
              <div className="relative dropdown-container">
                <button
                  onClick={() => {
                    setShowLengthSelector(!showLengthSelector);
                    setShowRoleSelector(false);
                    setShowFormatSelector(false);
                    setShowTuningSelector(false);
                    setShowModelSelector(false);
                  }}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-all duration-200 text-sm font-medium ${
                    showLengthSelector ? 'bg-white/20 border-white/30 shadow-lg' : 'bg-white/10 border-white/20 hover:bg-white/20 hover:border-white/30'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 text-white/60" />
                  <span className="text-white">{getCurrentOption('length')?.label || 'Length'}</span>
                  <ChevronDown className="w-4 h-4 text-white/60" />
                </button>
                
                {/* Length Dropdown */}
                {showLengthSelector && (
                  <div className="absolute bottom-full left-0 mb-2 w-48 bg-black/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl p-2 z-50">
                    {lengthOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={(e) => {
                          e.stopPropagation();
                          setResponseLength(option.value as ResponseLength);
                          setShowLengthSelector(false);
                        }}
                        className={`w-full flex items-center space-x-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-left ${
                          responseLength === option.value ? 'bg-blue-600/20 border border-blue-500/30' : ''
                        }`}
                      >
                        <option.icon className="w-4 h-4 text-white/60" />
                        <div>
                          <div className="text-sm font-medium text-white">{option.label}</div>
                          <div className="text-xs text-white/60">{option.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Tone Selector */}
              <div className="relative dropdown-container">
                <button
                  onClick={() => {
                    setShowTuningSelector(!showTuningSelector);
                    setShowRoleSelector(false);
                    setShowFormatSelector(false);
                    setShowLengthSelector(false);
                    setShowModelSelector(false);
                  }}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-all duration-200 text-sm font-medium ${
                    showTuningSelector ? 'bg-white/20 border-white/30 shadow-lg' : 'bg-white/10 border-white/20 hover:bg-white/20 hover:border-white/30'
                  }`}
                >
                  <Palette className="w-4 h-4 text-white/60" />
                  <span className="text-white">{getCurrentOption('tuning')?.label || 'Tone'}</span>
                  <ChevronDown className="w-4 h-4 text-white/60" />
                </button>
                
                {/* Tuning Dropdown */}
                {showTuningSelector && (
                  <div className="absolute bottom-full left-0 mb-2 w-48 bg-black/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl p-2 z-50">
                    {tuningOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTuningOption(option.value as TuningOption);
                          setShowTuningSelector(false);
                        }}
                        className={`w-full flex items-center space-x-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-left ${
                          tuningOption === option.value ? 'bg-blue-600/20 border border-blue-500/30' : ''
                        }`}
                      >
                        <option.icon className="w-4 h-4 text-white/60" />
                        <div>
                          <div className="text-sm font-medium text-white">{option.label}</div>
                          <div className="text-xs text-white/60">{option.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Format Selector */}
              <div className="relative dropdown-container">
                <button
                  onClick={() => {
                    setShowFormatSelector(!showFormatSelector);
                    setShowRoleSelector(false);
                    setShowLengthSelector(false);
                    setShowTuningSelector(false);
                    setShowModelSelector(false);
                  }}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-all duration-200 text-sm font-medium ${
                    showFormatSelector ? 'bg-white/20 border-white/30 shadow-lg' : 'bg-white/10 border-white/20 hover:bg-white/20 hover:border-white/30'
                  }`}
                >
                  <FileText className="w-4 h-4 text-white/60" />
                  <span className="text-white">{getCurrentOption('format')?.label || 'Format'}</span>
                  <ChevronDown className="w-4 h-4 text-white/60" />
                </button>
                
                {/* Format Dropdown */}
                {showFormatSelector && (
                  <div className="absolute bottom-full left-0 mb-2 w-48 bg-black/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl p-2 z-50">
                    {formatOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOutputFormat(option.value as OutputFormat);
                          setShowFormatSelector(false);
                        }}
                        className={`w-full flex items-center space-x-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-left ${
                          outputFormat === option.value ? 'bg-blue-600/20 border border-blue-500/30' : ''
                        }`}
                      >
                        <option.icon className="w-4 h-4 text-white/60" />
                        <div>
                          <div className="text-sm font-medium text-white">{option.label}</div>
                          <div className="text-xs text-white/60">{option.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* RAG Toggle */}
              <button
                onClick={() => setUseRAG(!useRAG)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-all duration-200 text-sm font-medium ${
                  useRAG 
                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg' 
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20 hover:border-white/30'
                }`}
              >
                <Database className="w-4 h-4" />
                <span>RAG</span>
              </button>
            </div>

            

            {/* Voice Input Indicator */}
            {isRecording && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg flex items-center space-x-3">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-red-400">Listening...</span>
                <span className="text-sm text-white/60">{transcript}</span>
              </div>
            )}

            {/* Input Area */}
            <div className="flex items-end space-x-4">
              <div className="flex-1">
                <textarea
                  ref={inputRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Describe what you want to create or accomplish..."
                  className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 resize-none focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-transparent transition-all duration-200"
                  rows={1}
                  style={{ minHeight: '48px', maxHeight: '120px' }}
                />
              </div>
              
              {/* Voice Input Button */}
              <button
                onClick={toggleListening}
                disabled={isGenerating}
                className={`p-3 rounded-xl transition-all duration-200 ${
                  isListening 
                    ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg' 
                    : 'bg-white/10 hover:bg-white/20 text-white hover:shadow-lg'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                title={isListening ? 'Stop recording' : 'Start voice input'}
              >
                {isListening ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </button>
              
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isGenerating}
                className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 disabled:from-gray-500 disabled:to-gray-600 text-black p-3 rounded-xl transition-all duration-200 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}