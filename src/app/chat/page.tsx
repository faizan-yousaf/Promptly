'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import ShareModal from '@/components/ShareModal';
import { useAuth, UserButton } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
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
  Database,
  Copy,
  Lightbulb,
  Target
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
  rawResponse?: {
    selectedTechnique?: string;
    whyTechnique?: string;
    enhancedPrompt?: string;
    usageTips?: string;
  };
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
  
  // RAG functionality - always enabled
  const useRAG = true;
  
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
  
  // Share modal states
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareContent, setShareContent] = useState('');
  
  // Message display format states (for on-the-fly format conversion)
  const [messageDisplayFormats, setMessageDisplayFormats] = useState<Record<string, OutputFormat>>({});
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const formatDropdownRef = useRef<HTMLDivElement>(null);
  const lengthDropdownRef = useRef<HTMLDivElement>(null);
  const tuningDropdownRef = useRef<HTMLDivElement>(null);
  const modelDropdownRef = useRef<HTMLDivElement>(null);
  
  // Button refs for positioning
  const roleButtonRef = useRef<HTMLButtonElement | null>(null);
  const modelButtonRef = useRef<HTMLButtonElement | null>(null);
  const lengthButtonRef = useRef<HTMLButtonElement | null>(null);
  const tuningButtonRef = useRef<HTMLButtonElement | null>(null);
  const formatButtonRef = useRef<HTMLButtonElement | null>(null);

  // Copy and share functions
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const openShareModal = (content: string) => {
    setShareContent(content);
    setShowShareModal(true);
  };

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
    if (isClient && isLoaded && isSignedIn) {
      try {
        const savedSessions = localStorage.getItem('chatSessions');
        console.log('Loading chat sessions from localStorage:', savedSessions ? 'Found sessions' : 'No sessions found');
        
        if (savedSessions) {
          const parsedSessions = JSON.parse(savedSessions);
          console.log('Parsed sessions:', parsedSessions.length, 'sessions');
          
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
          console.log('Successfully loaded', sessionsWithDates.length, 'chat sessions');
        }
      } catch (error) {
        console.error('Error loading chat sessions:', error);
        // If there's an error parsing, clear the corrupted data
        localStorage.removeItem('chatSessions');
      }
    }
  }, [isClient, isLoaded, isSignedIn]);

  // Save chat sessions to localStorage whenever they change
  useEffect(() => {
    if (isClient) {
      // Only save if we have sessions and we're not in the initial loading state
      if (chatSessions.length > 0) {
        console.log('Saving', chatSessions.length, 'chat sessions to localStorage');
        localStorage.setItem('chatSessions', JSON.stringify(chatSessions));
      } else {
        console.log('No chat sessions to save (empty array)');
      }
      // Don't remove localStorage on empty array - let it persist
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

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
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

  const handleSendMessage = useCallback(async () => {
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

      // Always use RAG endpoint
      const endpoint = '/api/rag';
      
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
          useRAG: true,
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
      
      const rawResponse = parseAIResponse(data.prompt || data.response);
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: parseAndFormatResponse(data.prompt || data.response, outputFormat),
        isUser: false,
        timestamp: new Date(),
        role: selectedRole,
        format: outputFormat,
        length: responseLength,
        tuning: tuningOption,
        rawResponse: rawResponse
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
  }, [inputValue, isGenerating, currentSession, selectedRole, outputFormat, responseLength, tuningOption, selectedModel]);

  // Handle prefill and auto-send from hero section
  useEffect(() => {
    if (isClient && isLoaded && isSignedIn) {
      try {
        const prefill = localStorage.getItem('prefillInput');
        const autoSend = localStorage.getItem('autoSendPrompt');
        
        if (prefill) {
          setInputValue(prefill);
          localStorage.removeItem('prefillInput');
          
          // Auto-send the prompt if it came from hero section
          if (autoSend === 'true') {
            localStorage.removeItem('autoSendPrompt');
            // Small delay to ensure component is fully mounted
            setTimeout(() => {
              handleSendMessage();
            }, 100);
          }
        }
      } catch {}
    }
  }, [isClient, isLoaded, isSignedIn]);

  // Parse AI response to extract structured data
  const parseAIResponse = (content: string) => {
    try {
      const sections = {
        selectedTechnique: '',
        whyTechnique: '',
        enhancedPrompt: '',
        usageTips: ''
      };

      // Extract Selected Technique
      const techniqueMatch = content.match(/(?:##\s*)?Selected Technique[\s\S]*?(?=##\s*(?:Why This Technique)|$)/i);
      if (techniqueMatch) {
        sections.selectedTechnique = techniqueMatch[0]
          .replace(/^(?:##\s*)?Selected Technique\s*/i, '')
          .replace(/^\*\*|\*\*$/g, '')
          .trim();
      }

      // Extract Why This Technique
      const whyMatch = content.match(/(?:##\s*)?Why This Technique[\s\S]*?(?=##\s*(?:Enhanced Prompt)|$)/i);
      if (whyMatch) {
        sections.whyTechnique = whyMatch[0]
          .replace(/^(?:##\s*)?Why This Technique\s*/i, '')
          .replace(/^\*\*|\*\*$/g, '')
          .trim();
      }

      // Extract Enhanced Prompt
      const promptMatch = content.match(/(?:##\s*)?Enhanced Prompt[\s\S]*?(?=##\s*(?:Usage Tips)|$)/i);
      if (promptMatch) {
        sections.enhancedPrompt = promptMatch[0]
          .replace(/^(?:##\s*)?Enhanced Prompt\s*/i, '')
          .replace(/^\*\*|\*\*$/g, '')
          .trim();
      }

      // Extract Usage Tips
      const tipsMatch = content.match(/(?:##\s*)?Usage Tips[\s\S]*?$/i);
      if (tipsMatch) {
        sections.usageTips = tipsMatch[0]
          .replace(/^(?:##\s*)?Usage Tips\s*/i, '')
          .replace(/^\*\*|\*\*$/g, '')
          .trim();
      }

      return sections;
    } catch (error) {
      console.error('Error parsing AI response:', error);
      return {
        selectedTechnique: '',
        whyTechnique: '',
        enhancedPrompt: content, // Fallback to full content
        usageTips: ''
      };
    }
  };

  // Handle format conversion for a specific message
  const handleFormatConversion = (messageId: string, newFormat: OutputFormat) => {
    setMessageDisplayFormats(prev => ({
      ...prev,
      [messageId]: newFormat
    }));
  };

  // Get the display format for a message (either converted or original)
  const getMessageDisplayFormat = (message: ChatMessage): OutputFormat => {
    return messageDisplayFormats[message.id] || message.format || 'text';
  };

  // Convert XML to Plain Text by extracting text content
  const convertXMLToPlainText = (xmlContent: string): string => {
    try {
      // Remove XML declaration
      let cleanXML = xmlContent.replace(/<\?xml[^>]*\?>/g, '').trim();
      
      // Try to extract specific sections first (structured approach)
      const sections: string[] = [];
      
      // Extract role
      const roleMatch = cleanXML.match(/<role[^>]*>([^<]*)<\/role>/i);
      if (roleMatch) sections.push(`Role: ${roleMatch[1].trim()}`);
      
      // Extract task
      const taskMatch = cleanXML.match(/<task[^>]*>([^<]*)<\/task>/i);
      if (taskMatch) sections.push(`Task: ${taskMatch[1].trim()}`);
      
      // Extract context
      const contextMatch = cleanXML.match(/<context[^>]*>([^<]*)<\/context>/i);
      if (contextMatch) sections.push(`Context: ${contextMatch[1].trim()}`);
      
      // Extract requirements
      const requirements = cleanXML.match(/<requirement[^>]*>([^<]*)<\/requirement>/gi);
      if (requirements) {
        const reqList = requirements.map(req => req.replace(/<\/?requirement[^>]*>/gi, '').trim());
        sections.push(`Requirements:\n${reqList.map(req => `• ${req}`).join('\n')}`);
      }
      
      // Extract constraints
      const constraints = cleanXML.match(/<constraint[^>]*>([^<]*)<\/constraint>/gi);
      if (constraints) {
        const conList = constraints.map(con => con.replace(/<\/?constraint[^>]*>/gi, '').trim());
        sections.push(`Constraints:\n${conList.map(con => `• ${con}`).join('\n')}`);
      }
      
      // Extract examples
      const examples = cleanXML.match(/<example[^>]*>([^<]*)<\/example>/gi);
      if (examples) {
        const exList = examples.map(ex => ex.replace(/<\/?example[^>]*>/gi, '').trim());
        sections.push(`Examples:\n${exList.map(ex => `• ${ex}`).join('\n')}`);
      }
      
      // Extract output format
      const outputMatch = cleanXML.match(/<output_format[^>]*>([^<]*)<\/output_format>/i);
      if (outputMatch) sections.push(`Output Format: ${outputMatch[1].trim()}`);
      
      // Extract tone
      const toneMatch = cleanXML.match(/<tone[^>]*>([^<]*)<\/tone>/i);
      if (toneMatch) sections.push(`Tone: ${toneMatch[1].trim()}`);
      
      // Extract audience
      const audienceMatch = cleanXML.match(/<audience[^>]*>([^<]*)<\/audience>/i);
      if (audienceMatch) sections.push(`Audience: ${audienceMatch[1].trim()}`);
      
      // If we found structured sections, return them
      if (sections.length > 0) {
        return sections.join('\n\n');
      }
      
      // Fallback: extract all text content if no structured sections found
      const textContent = cleanXML
        .replace(/<[^>]*>/g, '') // Remove all XML tags
        .replace(/\s+/g, ' ') // Normalize whitespace
        .trim();
      
      return textContent || xmlContent; // Return extracted text or original content
    } catch (error) {
      console.error('Error converting XML to Plain Text:', error);
      return xmlContent; // Fallback to original content
    }
  };

  // Convert JSON to Plain Text by extracting values
  const convertJSONToPlainText = (jsonData: any): string => {
    try {
      const sections: string[] = [];
      
      // Handle different JSON structures
      if (typeof jsonData === 'object' && jsonData !== null) {
        Object.entries(jsonData).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            sections.push(`${key.charAt(0).toUpperCase() + key.slice(1)}:\n${value.map(item => `• ${item}`).join('\n')}`);
          } else if (typeof value === 'string' && value.trim()) {
            sections.push(`${key.charAt(0).toUpperCase() + key.slice(1)}: ${value}`);
          }
        });
      }
      
      return sections.join('\n\n');
    } catch (error) {
      console.error('Error converting JSON to Plain Text:', error);
      return JSON.stringify(jsonData, null, 2); // Fallback to formatted JSON
    }
  };

  // Convert Plain Text to JSON
  const convertToJSON = (content: string): string => {
    try {
      // Try to parse as JSON first
      if (content.trim().startsWith('{') || content.trim().startsWith('[')) {
        const parsed = JSON.parse(content);
        return JSON.stringify(parsed, null, 2);
      }
      
      // Create structured JSON from plain text
      const lines = content.split('\n').filter(line => line.trim());
      const jsonData: any = {
        prompt: content,
        format: "json",
        timestamp: new Date().toISOString()
      };
      
      // Try to extract structured information
      lines.forEach(line => {
        if (line.includes(':')) {
          const [key, ...valueParts] = line.split(':');
          const value = valueParts.join(':').trim();
          if (key && value) {
            const cleanKey = key.toLowerCase().replace(/\s+/g, '_');
            if (cleanKey.includes('requirement') || cleanKey.includes('constraint') || cleanKey.includes('example')) {
              if (!jsonData[cleanKey]) jsonData[cleanKey] = [];
              jsonData[cleanKey].push(value);
            } else {
              jsonData[cleanKey] = value;
            }
          }
        }
      });
      
      return JSON.stringify(jsonData, null, 2);
    } catch (error) {
      console.error('Error converting to JSON:', error);
      return JSON.stringify({ prompt: content, format: "json" }, null, 2);
    }
  };

  // Convert Plain Text to XML
  const convertToXML = (content: string): string => {
    try {
      // Try to parse as XML first
      if (content.trim().startsWith('<?xml') || content.trim().startsWith('<')) {
        return content;
      }
      
      // Create structured XML from plain text
      const lines = content.split('\n').filter(line => line.trim());
      let xmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n<prompt>\n';
      
      // Extract structured information
      const sections: { [key: string]: string[] } = {};
      
      lines.forEach(line => {
        if (line.includes(':')) {
          const [key, ...valueParts] = line.split(':');
          const value = valueParts.join(':').trim();
          if (key && value) {
            const cleanKey = key.toLowerCase().replace(/\s+/g, '_');
            if (cleanKey.includes('requirement') || cleanKey.includes('constraint') || cleanKey.includes('example')) {
              if (!sections[cleanKey]) sections[cleanKey] = [];
              sections[cleanKey].push(value);
            } else {
              xmlContent += `  <${cleanKey}>${value}</${cleanKey}>\n`;
            }
          }
        } else if (line.trim()) {
          // Add as general content
          xmlContent += `  <content>${line.trim()}</content>\n`;
        }
      });
      
      // Add structured sections
      Object.entries(sections).forEach(([key, values]) => {
        xmlContent += `  <${key}s>\n`;
        values.forEach(value => {
          xmlContent += `    <${key}>${value}</${key}>\n`;
        });
        xmlContent += `  </${key}s>\n`;
      });
      
      xmlContent += '</prompt>';
      return xmlContent;
    } catch (error) {
      console.error('Error converting to XML:', error);
      return `<?xml version="1.0" encoding="UTF-8"?>\n<prompt>${content}</prompt>`;
    }
  };

  // Smart content detection and formatting
  const smartFormatContent = (content: string, format: OutputFormat) => {
    try {
      // Clean the content first - remove any markdown formatting and extra text
      let cleanContent = content.trim();
      
      // Remove markdown code blocks if present
      cleanContent = cleanContent.replace(/```json\s*|\s*```/g, '');
      cleanContent = cleanContent.replace(/```xml\s*|\s*```/g, '');
      
      // Remove any extra text that might be mixed in
      cleanContent = cleanContent.replace(/\*\*[^*]+\*\*:?\s*/g, '');
      
      // Detect current format of the content
      const isXML = cleanContent.trim().startsWith('<?xml') || cleanContent.trim().startsWith('<');
      const isJSON = cleanContent.trim().startsWith('{') || cleanContent.trim().startsWith('[');
      const isPlainText = !isXML && !isJSON;
      
      // Extract base content for conversion
      let baseContent = cleanContent;
      if (isXML) {
        baseContent = convertXMLToPlainText(cleanContent);
      } else if (isJSON) {
        try {
          const parsed = JSON.parse(cleanContent);
          baseContent = convertJSONToPlainText(parsed);
        } catch {
          baseContent = cleanContent;
        }
      }
      
      // Convert to target format
      if (format === 'json') {
        if (isJSON) {
          // Already JSON, just format it
          try {
            const parsed = JSON.parse(cleanContent);
            return JSON.stringify(parsed, null, 2);
          } catch {
            return cleanContent;
          }
        } else {
          // Convert to JSON
          return convertToJSON(baseContent);
        }
      } else if (format === 'xml') {
        if (isXML) {
          // Already XML, return as-is
          return cleanContent;
        } else {
          // Convert to XML
          return convertToXML(baseContent);
        }
      } else if (format === 'text') {
        // Always return plain text
        return baseContent;
      }
      
      return cleanContent;
      
    } catch (error) {
      console.error('Error formatting content:', error);
      return content;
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
      
      // Clean up the response first - remove any duplicate sections
      let cleanedResponse = aiResponse;
      
      // Remove duplicate sections by keeping only the first occurrence of each
      const sectionsToClean = [
        '**Selected Technique:**',
        '**Why This Technique:**', 
        '**Generated Professional Prompt:**',
        '**Usage Tips:**'
      ];
      
      sectionsToClean.forEach(sectionHeader => {
        const regex = new RegExp(`(${sectionHeader.replace(/\*/g, '\\*')}[\\s\\S]*?)(?=\\*\\*[^*]+\\*\\*:|$)`, 'g');
        const matches = cleanedResponse.match(regex);
        if (matches && matches.length > 1) {
          // Keep only the first occurrence, remove the rest
          const firstMatch = matches[0];
          const restMatches = matches.slice(1);
          restMatches.forEach(match => {
            cleanedResponse = cleanedResponse.replace(match, '');
          });
        }
      });
      
      // Extract the prompt section for formatting
      const promptSection = extractSection(cleanedResponse, "Generated Professional Prompt");
      
      if (promptSection && outputFormat !== 'text') {
        console.log('Found prompt section, formatting as:', outputFormat);
        const formattedPrompt = smartFormatContent(promptSection, outputFormat);
        
        // Replace the original prompt section with the formatted one
        const originalPromptPattern = /(\*\*Generated Professional Prompt:\*\*[\s\S]*?)(?=\*\*|$)/;
        cleanedResponse = cleanedResponse.replace(originalPromptPattern, `**Generated Professional Prompt:**\n${formattedPrompt}`);
      }
      
      // Remove duplicate usage tips that appear both in the prompt and as separate sections
      cleanedResponse = cleanedResponse.replace(/\*\*Usage Tips:\*\*[\s\S]*?(?=\*\*|$)/g, (match, offset, string) => {
        // Only keep the first occurrence
        const firstOccurrence = string.indexOf('**Usage Tips:**');
        if (string.indexOf('**Usage Tips:**', firstOccurrence + 1) === offset) {
          return ''; // Remove duplicate
        }
        return match;
      });
      
      // Clean up any extra whitespace and normalize line breaks
      cleanedResponse = cleanedResponse
        .replace(/\n\s*\n\s*\n/g, '\n\n') // Remove excessive blank lines
        .replace(/\*\*\s*\*\*/g, '**') // Clean up malformed bold markers
        .trim();
      
      // Ensure all headings are proper Markdown headings with consistent formatting
      cleanedResponse = cleanedResponse
        .replace(/^(\s*)(Selected Technique)/im, '$1\n## $2')
        .replace(/^(\s*)(Why This Technique)/im, '$1\n## $2')
        .replace(/^(\s*)(Enhanced Prompt)/im, '$1\n## $2')
        .replace(/^(\s*)(Usage Tips)/im, '$1\n## $2')
        .replace(/\*\*(Selected Technique|Why This Technique|Enhanced Prompt|Usage Tips):?\*\*/g, '## $1')
        .replace(/\*\*(Selected Technique|Why This Technique|Enhanced Prompt|Usage Tips):?\*\*/g, '## $1');
      
      return cleanedResponse;
      
    } catch (error) {
      console.error('Error parsing response:', error);
      // Fallback to original response
      return aiResponse;
    }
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
    { value: 'developer', label: 'Developer', icon: Code },
    { value: 'marketer', label: 'Marketer', icon: Zap },
    { value: 'writer', label: 'Writer', icon: FileText },
    { value: 'researcher', label: 'Researcher', icon: Brain },
    { value: 'entrepreneur', label: 'Entrepreneur', icon: Sparkles },
    { value: 'student', label: 'Student', icon: MessageSquare },
  ];

  const formatOptions = [
    { value: 'text', label: 'Plain', icon: FileText },
    { value: 'json', label: 'JSON', icon: Code },
    { value: 'xml', label: 'XML', icon: Code },
  ];

  const lengthOptions = [
    { value: 'short', label: 'Short', icon: Zap },
    { value: 'medium', label: 'Medium', icon: FileText },
    { value: 'long', label: 'Long', icon: MessageSquare },
  ];

  const tuningOptions = [
    { value: 'creative', label: 'Creative', icon: Sparkles },
    { value: 'balanced', label: 'Balanced', icon: Palette },
    { value: 'precise', label: 'Precise', icon: Brain },
  ];

  const modelOptions = [
    { value: 'chatgpt', label: 'ChatGPT', icon: MessageSquare },
    { value: 'claude', label: 'Claude', icon: Brain },
    { value: 'gemini', label: 'Gemini', icon: Sparkles },
    { value: 'groq', label: 'Groq', icon: Zap },
    { value: 'qwen', label: 'Qwen', icon: Brain },
    { value: 'perplexity', label: 'Perplexity', icon: Search },
    { value: 'anthropic', label: 'Anthropic', icon: Brain },
    { value: 'openai', label: 'OpenAI', icon: MessageSquare },
    { value: 'mistral', label: 'Mistral', icon: Sparkles },
    { value: 'llama', label: 'Llama', icon: Brain },
    { value: 'codellama', label: 'CodeLlama', icon: Code },
    { value: 'phind', label: 'Phind', icon: Search },
    { value: 'poe', label: 'Poe', icon: MessageSquare },
    { value: 'bard', label: 'Bard', icon: Sparkles },
    { value: 'bing', label: 'Bing', icon: Search },
    { value: 'duckduckgo', label: 'DuckDuckGo', icon: Search },
    { value: 'bolt.new', label: 'Bolt.new', icon: Code },
    { value: 'v0.dev', label: 'v0.dev', icon: Code },
    { value: 'lovable', label: 'Lovable', icon: Code },
    { value: 'trae', label: 'TRAE', icon: Code },
    { value: 'minimax', label: 'MiniMAX', icon: Code },
    { value: 'cursor', label: 'Cursor', icon: Code },
    { value: 'github-copilot', label: 'GitHub Copilot', icon: Code },
    { value: 'replit', label: 'Replit', icon: Code },
    { value: 'codespaces', label: 'GitHub Codespaces', icon: Code },
    { value: 'dalle', label: 'DALL-E', icon: Palette },
    { value: 'midjourney', label: 'Midjourney', icon: Sparkles },
    { value: 'stable-diffusion', label: 'Stable Diffusion', icon: Image },
    { value: 'leonardo', label: 'Leonardo', icon: Image },
    { value: 'runway', label: 'Runway', icon: Image },
    { value: 'pika', label: 'Pika', icon: Image },
    { value: 'sora', label: 'Sora', icon: Image },
    { value: 'firefly', label: 'Firefly', icon: Image },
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

  // Helper function to create AI section headers - plain white text
  const createAISectionHeader = (IconComponent: React.ComponentType<any>, iconColor: string, children: React.ReactNode) => (
    <div className="text-white font-semibold text-sm mb-1">
      {children}
    </div>
  );

  // Helper function for dropdown styling
  const getDropdownClasses = (width: string = "w-40", padding: string = "p-1.5") => 
    `fixed ${width} bg-black/95 backdrop-blur-xl border border-white/20 rounded-2xl shadow-xl ${padding} z-[100]`;

  // Helper function to get dropdown position - simplified approach
  const getDropdownPosition = (buttonRef: any, dropdownWidth: string = "w-40") => {
    if (!buttonRef.current) return { top: 0, left: 0 };
    
    const rect = buttonRef.current.getBoundingClientRect();
    const dropdownWidthPx = dropdownWidth === "w-60" ? 240 : 160;
    const leftPosition = Math.max(10, rect.left + (rect.width / 2) - (dropdownWidthPx / 2));
    
    return {
      top: rect.top - 10,
      left: leftPosition,
      transform: 'translateY(-100%)'
    };
  };

  // Add responsive scrollbar hiding utility
  const scrollbarHideClasses = "scrollbar-hide";



  return (
    <div className="min-h-screen bg-black text-white overflow-visible">
      <div className="flex h-screen overflow-visible">
        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div className={`fixed lg:static inset-y-0 left-0 z-50 lg:z-auto bg-black/95 backdrop-blur-xl border-r border-white/10 transition-all duration-300 lg:transition-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${sidebarCollapsed ? 'lg:w-12' : 'w-48 sm:w-52 sm:w-58 lg:w-46'}`}>
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className={`border-b border-white/10 ${sidebarCollapsed ? 'p-1.5' : 'p-2 sm:p-2.5 sm:p-3'}`}>
              <div className="flex items-center justify-between">
                {!sidebarCollapsed && <Logo size="sm" href="/" />}
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    className="hidden lg:flex p-1.5 hover:bg-white/10 rounded-lg transition-colors touch-target"
                    title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                    aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                  >
                    <ChevronDown className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-white transition-transform duration-300 ${sidebarCollapsed ? 'rotate-90' : '-rotate-90'}`} />
                  </button>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="lg:hidden p-1.5 hover:bg-white/10 rounded-lg transition-colors touch-target"
                    aria-label="Close sidebar"
                  >
                    <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  </button>
                </div>
              </div>
            </div>

            {/* New Chat Button */}
            <div className={`${sidebarCollapsed ? 'flex justify-center px-1.5 pb-1.5' : 'px-2 sm:px-2.5 sm:px-3 pb-2 sm:pb-2.5 sm:pb-3'}`}>
              <button
                onClick={createNewSession}
                className={`bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-black transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-xl touch-target ${
                  sidebarCollapsed 
                    ? 'w-8 h-8 sm:w-10 sm:h-10 rounded-full' 
                    : 'w-full py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl gap-1 sm:gap-1.5 text-xs font-medium'
                }`}
                title="New Chat"
                aria-label="Create new chat"
              >
                <Plus className={sidebarCollapsed ? "w-3.5 h-3.5 sm:w-4 sm:h-4" : "w-3 h-3 sm:w-3.5 sm:h-3.5"} />
                {!sidebarCollapsed && <span className="text-xs">New Chat</span>}
              </button>
            </div>

            {/* Chat History */}
            <div className={`flex-1 overflow-y-auto space-y-1 ${sidebarCollapsed ? 'p-1.5' : 'p-2 sm:p-2.5 sm:p-3'}`}>
              {sidebarCollapsed ? (
                // When collapsed, show empty space
                <div></div>
              ) : (
                // When expanded, show chat history
                <>
                  {chatSessions.length === 0 ? (
                    <div className="text-white/40 text-xs text-center py-3 sm:py-4 px-1.5">
                      No conversations yet
                    </div>
                  ) : (
                    chatSessions.map((session) => (
                      <div
                        key={session.id}
                        className={`group p-1.5 sm:p-2.5 rounded-lg cursor-pointer transition-all duration-200 touch-target ${
                          currentSession?.id === session.id
                            ? 'bg-gradient-to-r from-cyan-400/20 to-blue-500/20 border border-cyan-400/30'
                            : 'hover:bg-white/10'
                        }`}
                        onClick={() => {
                          setCurrentSession(session);
                          setSidebarOpen(false);
                        }}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-white truncate">
                              {session.title}
                            </div>
                            <div className="text-xs text-white/60 mt-0.5">
                              {session.lastMessage.toLocaleDateString()}
                            </div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSession(session.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded transition-colors touch-target"
                            aria-label="Delete chat"
                          >
                            <Trash2 className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white/60 hover:text-red-400" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className={`flex-1 flex flex-col bg-black transition-all duration-300 overflow-visible ${sidebarCollapsed ? 'lg:ml-0' : ''}`}>
          {/* Chat Header */}
          <div className="border-b border-white/10 px-2 sm:px-2.5 sm:px-3 py-1.5 sm:py-2.5 bg-black/80 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-1.5 hover:bg-white/10 rounded-lg transition-colors touch-target"
                  aria-label="Open sidebar"
                >
                  <Menu className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                </button>
                <h2 className="text-xs sm:text-sm font-semibold text-white truncate">
                  {currentSession?.title || 'New Chat'}
                </h2>
              </div>
              <div className="flex items-center space-x-1 sm:space-x-1.5">
                {currentSession && (
                  <div className="relative" data-chat-menu>
                    <button
                      onClick={() => setShowChatMenu(!showChatMenu)}
                      className="p-1.5 hover:bg-white/10 rounded-lg transition-colors touch-target"
                      title="Chat Options"
                      aria-label="Chat options"
                    >
                      <MoreVertical className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/60" />
                    </button>
                    
                    {/* Chat Menu Dropdown */}
                    {showChatMenu && (
                      <div className="absolute right-0 top-full mt-1.5 w-32 sm:w-37 sm:w-41 bg-black/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-lg p-1.5 z-10">
                        <button
                          onClick={() => {
                            exportChat(currentSession);
                            setShowChatMenu(false);
                          }}
                          className="w-full flex items-center space-x-2 p-2 hover:bg-white/10 rounded-lg transition-colors text-left touch-target"
                        >
                          <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/60" />
                          <span className="text-xs text-white">Export Chat</span>
                        </button>
                        <button
                          onClick={() => {
                            shareChat(currentSession);
                            setShowChatMenu(false);
                          }}
                          className="w-full flex items-center space-x-2 p-2 hover:bg-white/10 rounded-lg transition-colors text-left touch-target"
                        >
                          <Share2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/60" />
                          <span className="text-xs text-white">Share Chat</span>
                        </button>
                        <button
                          onClick={() => {
                            deleteSession(currentSession.id);
                            setShowChatMenu(false);
                          }}
                          className="w-full flex items-center space-x-2 p-2 hover:bg-white/10 rounded-lg transition-colors text-left text-red-400 hover:text-red-300 touch-target"
                        >
                          <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          <span className="text-xs">Delete Chat</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
                <UserButton 
                  appearance={{
                    elements: {
                      userButtonAvatarBox: "w-6 h-6 sm:w-8 sm:h-8 rounded-full",
                      userButtonTrigger: "focus:shadow-none",
                      userButtonPopoverCard: "bg-white border border-gray-300 shadow-xl rounded-lg",
                      userButtonPopoverMain: "bg-white text-black",
                      userButtonPopoverActionButton: "text-black hover:bg-gray-100 border-none",
                      userButtonPopoverActionButtonText: "text-black font-medium",
                      userButtonPopoverActionButtonIcon: "text-black",
                      userButtonPopoverFooter: "bg-white border-t border-gray-200 text-black",
                      userButtonPopoverCardArrow: "fill-white",
                      userButtonPopoverCardArrowBox: "fill-white",
                      userButtonPopoverActionButtonIconBox: "text-black",
                      userButtonPopoverActionButtonTextContainer: "text-black",
                      userButtonPopoverHeader: "bg-white text-black",
                      userButtonPopoverHeaderTitle: "text-black font-semibold",
                      userButtonPopoverHeaderSubtitle: "text-gray-600",
                      userButtonPopoverFooterAction: "text-black hover:bg-gray-100",
                      userButtonPopoverFooterActionText: "text-black",
                      userButtonPopoverFooterActionIcon: "text-black",
                    }
                  }}
                />
              </div>
            </div>
          </div>

                     {/* Messages */}
           <div className={`flex-1 overflow-y-auto px-1 sm:px-4 py-1 sm:py-2 sm:py-8 ${!currentSession || currentSession.messages.length === 0 ? 'flex items-center justify-center' : ''} ${scrollbarHideClasses}`}>
             {!currentSession || currentSession.messages.length === 0 ? (
               <div className="w-full max-w-4xl mx-auto px-2 sm:px-6">
                 {/* Welcome Section */}
                 <div className="text-center mb-3 sm:mb-4 sm:mb-6 sm:mb-8">
                   <div className="w-10 h-10 sm:w-12 sm:h-12 sm:w-14 sm:h-14 sm:w-20 sm:h-20 mx-auto mb-2 sm:mb-3 sm:mb-4 sm:mb-6 bg-gradient-to-r from-cyan-400/20 to-blue-500/20 rounded-full flex items-center justify-center">
                     <img 
                       src="/logo.png" 
                       alt="Promptly Logo" 
                       className="w-5 h-5 sm:w-6 sm:h-6 sm:w-7 sm:h-7 sm:w-10 sm:h-10 filter brightness-0 invert"
                     />
                   </div>
                   <h3 className="text-sm sm:text-base sm:text-lg sm:text-2xl lg:text-3xl font-bold mb-1.5 sm:mb-2 sm:mb-3 sm:mb-4 text-white">Welcome to Promptly</h3>
                   <p className="text-white/70 mb-2 sm:mb-3 sm:mb-4 sm:mb-6 text-xs sm:text-sm sm:text-lg leading-relaxed max-w-2xl mx-auto px-1 sm:px-2">
                     Optimize your prompts for any AI model. Select your target model and I'll help you create the perfect prompt for the best results.
                   </p>
                 </div>
                 
                 {/* Quick Start Suggestions - Mobile Optimized */}
                 <div className="space-y-1.5 sm:space-y-2 sm:space-y-3 sm:space-y-4">
                   <h4 className="text-xs sm:text-base font-semibold text-white/90 text-center mb-1.5 sm:mb-2 sm:mb-3 sm:mb-4 px-1 sm:px-2">
                     Try these examples to get started:
                   </h4>
                   
                   {/* Mobile: 2x2 grid, Tablet+: Grid */}
                   <div className="grid grid-cols-2 md:grid-cols-2 gap-1.5 sm:gap-2 sm:gap-4">
                    {[
                      {
                        title: "React Component",
                        description: "Create a React component for a landing page",
                        mobileDescription: "Create a React component...",
                        icon: Code,
                        color: "from-blue-500/20 to-cyan-500/20"
                      },
                      {
                        title: "Marketing Email",
                        description: "Generate a marketing email for a SaaS product",
                        mobileDescription: "Generate a marketing email...",
                        icon: Zap,
                        color: "from-purple-500/20 to-pink-500/20"
                      },
                      {
                        title: "API Documentation",
                        description: "Write documentation for an API endpoint",
                        mobileDescription: "Write documentation...",
                        icon: FileText,
                        color: "from-green-500/20 to-emerald-500/20"
                      },
                      {
                        title: "Blog Post",
                        description: "Create a blog post about AI trends",
                        mobileDescription: "Create a blog post...",
                        icon: MessageSquare,
                        color: "from-orange-500/20 to-red-500/20"
                      }
                    ].map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => setInputValue(suggestion.description)}
                        className="group p-2 sm:p-2.5 sm:p-3 sm:p-5 text-left bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all duration-300 hover:border-white/20 hover:shadow-lg hover:shadow-cyan-500/10 touch-target"
                      >
                        <div className="flex items-start space-x-1.5 sm:space-x-2 sm:space-x-3">
                          <div className={`w-5 h-5 sm:w-6 sm:h-6 sm:w-8 sm:h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-r ${suggestion.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200`}>
                            <suggestion.icon className="w-2.5 h-2.5 sm:w-3 sm:h-3 sm:w-4 sm:h-4 sm:w-5 sm:h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className="text-xs sm:text-base font-semibold text-white mb-0.5 sm:mb-1 group-hover:text-cyan-400 transition-colors">
                              {suggestion.title}
                            </h5>
                            <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                              <span className="sm:hidden">{suggestion.mobileDescription}</span>
                              <span className="hidden sm:inline">{suggestion.description}</span>
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                   </div>
                 </div>
              </div>
            ) : (
              <>
                <div className="w-full px-1 sm:px-6 space-y-1.5 sm:space-y-2 sm:space-y-4">
                  {currentSession?.messages.map((message) => (
                    <div key={message.id} className="flex flex-col">
                      {message.isUser ? (
                        // User message - positioned on right side with responsive margins
                        <div className="flex justify-end mb-1.5 sm:mb-2 sm:mb-3">
                          <div className="flex items-end space-x-1 sm:space-x-2 max-w-[95%] sm:max-w-[70%] md:max-w-[60%] mr-0.5 sm:mr-4 md:mr-12">
                            <div className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-white px-2 sm:px-4 py-1.5 sm:py-2 sm:py-3 rounded-2xl rounded-br-md shadow-lg border border-cyan-500/30">
                              <div className="text-xs sm:text-sm sm:text-base leading-relaxed">{message.content}</div>
                            </div>
                            <div className="w-4 h-4 sm:w-5 sm:h-5 sm:w-6 sm:h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 shadow-lg flex items-center justify-center flex-shrink-0">
                              <User className="w-2 h-2 sm:w-2.5 sm:h-2.5 sm:w-3 sm:h-3 sm:w-5 sm:h-5 text-white" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        // AI message - positioned on left side with responsive margins
                        <div className="flex justify-start mb-1.5 sm:mb-2 sm:mb-3">
                          <div className="flex items-start space-x-1 sm:space-x-2 max-w-[98%] sm:max-w-[85%] md:max-w-[75%] ml-0.5 sm:ml-4 md:ml-12">
                            <div className="w-4 h-4 sm:w-5 sm:h-5 sm:w-6 sm:h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 shadow-lg flex items-center justify-center flex-shrink-0">
                              <img 
                                src="/logo.png" 
                                alt="Promptly Logo" 
                                className="w-2 h-2 sm:w-2.5 sm:h-2.5 sm:w-3 sm:h-3 sm:w-5 sm:h-5 filter brightness-0 invert"
                              />
                            </div>
                            <div className="flex-1">
                              <div className="markdown-enhanced text-white text-xs sm:text-sm sm:text-base leading-relaxed">
                                {(() => {
                                  // Parse the content to find and extract Enhanced Prompt section
                                  const content = message.content;
                                  
                                  // Find the Enhanced Prompt section using various patterns
                                  const enhancedPromptRegex = /(?:##\s*)?Enhanced Prompt[\s\S]*?(?=##\s*(?:Usage Tips)|$)/i;
                                  const match = content.match(enhancedPromptRegex);
                                  
                                  if (match) {
                                    let enhancedPromptContent = match[0];
                                    
                                    // Clean up the heading
                                    enhancedPromptContent = enhancedPromptContent
                                      .replace(/^(?:##\s*)?Enhanced Prompt\s*/i, '')
                                      .replace(/^\*\*|\*\*$/g, '')
                                      .trim();
                                    
                                    // Remove any trailing ## symbols from the end of Enhanced Prompt content
                                    enhancedPromptContent = enhancedPromptContent.replace(/\s*##\s*$/, '').trim();
                                    
                                    // Split content into parts before and after Enhanced Prompt
                                    const beforeEnhancedPrompt = content.substring(0, content.indexOf(match[0]));
                                    let afterEnhancedPrompt = content.substring(content.indexOf(match[0]) + match[0].length);
                                    
                                    // Ensure Usage Tips heading has proper ## markdown formatting with empty line before
                                    afterEnhancedPrompt = afterEnhancedPrompt.replace(
                                      /^(\s*)(Usage Tips)/i, 
                                      '$1\n## $2'
                                    );
                                    
                                    return (
                                      <>
                                        <ReactMarkdown 
                                          remarkPlugins={[remarkGfm]}
                                          components={{
                                            h1: ({children, ...props}) => createAISectionHeader(Sparkles, "text-cyan-400", children),
                                            h2: ({children, ...props}) => createAISectionHeader(Lightbulb, "text-yellow-400", children),
                                            h3: ({children, ...props}) => createAISectionHeader(Target, "text-green-400", children),
                                            h4: ({children, ...props}) => createAISectionHeader(Code, "text-purple-400", children),
                                            p: ({children, ...props}) => <p className="text-white text-sm leading-relaxed mb-2">{children}</p>,
                                            code: ({children, className, ...props}) => <code className={`${className} text-white text-sm`} {...props}>{children}</code>
                                          }}
                                        >
                                          {beforeEnhancedPrompt}
                                        </ReactMarkdown>
                                        
                                        {/* Enhanced Prompt Section with Box */}
                                        <div className="my-3">
                                          <div className="flex items-center justify-between mb-1.5">
                                            <div className="text-white font-semibold text-sm">Enhanced Prompt</div>
                                            {messageDisplayFormats[message.id] && messageDisplayFormats[message.id] !== message.format && (
                                              <div className="text-xs text-cyan-400 bg-cyan-400/10 px-1.5 py-0.5 rounded-full">
                                                Converted to {messageDisplayFormats[message.id].toUpperCase()}
                                              </div>
                                            )}
                                          </div>
                                          <div className="bg-gray-800/80 border border-gray-700/50 rounded-lg p-3 relative group w-full">
                                            <div className="w-full max-w-full overflow-hidden">
                                              {(() => {
                                                // Get the display format for this message (either converted or original)
                                                const displayFormat = getMessageDisplayFormat(message);
                                                
                                                // Use raw response data if available, otherwise fallback to parsed content
                                                const promptContent = message.rawResponse?.enhancedPrompt || enhancedPromptContent;
                                                
                                                // Format the content based on the display format
                                                const formattedContent = smartFormatContent(promptContent, displayFormat);
                                                
                                                // For JSON and XML, add markdown formatting
                                                if (displayFormat === 'json' || displayFormat === 'xml') {
                                                  return (
                                                    <div className="w-full [&_*]:!text-white [&_code]:!text-white [&_pre]:!text-white [&_span]:!text-white" style={{ color: 'white !important' }}>
                                                      <ReactMarkdown 
                                                        remarkPlugins={[remarkGfm]}
                                                        components={{
                                                          code: ({children, className, ...props}) => (
                                                            <code className={`${className} !text-white text-sm font-mono bg-gray-700/50 px-1 py-0.5 rounded`} style={{ color: 'white !important' }} {...props}>
                                                              {children}
                                                            </code>
                                                          ),
                                                          pre: ({children, ...props}) => (
                                                            <pre className="!text-white text-sm whitespace-pre-wrap break-words overflow-hidden w-full bg-gray-700/30 p-3 rounded-lg" style={{ color: 'white !important' }} {...props}>
                                                              {children}
                                                            </pre>
                                                          ),
                                                          p: ({children, ...props}) => (
                                                            <p className="!text-white text-sm leading-relaxed mb-2" style={{ color: 'white !important' }} {...props}>
                                                              {children}
                                                            </p>
                                                          ),
                                                          span: ({children, ...props}) => (
                                                            <span className="!text-white" style={{ color: 'white !important' }} {...props}>
                                                              {children}
                                                            </span>
                                                          )
                                                        }}
                                                      >
                                                        {`\`\`\`${displayFormat}\n${formattedContent}\n\`\`\``}
                                                      </ReactMarkdown>
                                                    </div>
                                                  );
                                                }
                                                
                                                // For plain text, return as-is with proper wrapping
                                                return (
                                                  <div className="text-white text-sm leading-relaxed whitespace-pre-wrap break-words overflow-hidden w-full">
                                                    {formattedContent}
                                                  </div>
                                                );
                                              })()}
                                            </div>
                                            <div className="flex items-center space-x-1.5 mt-2 pt-1.5 border-t border-gray-600/30">
                                              {/* Format Conversion Dropdown */}
                                              <div className="relative">
                                                <select
                                                  value={getMessageDisplayFormat(message)}
                                                  onChange={(e) => handleFormatConversion(message.id, e.target.value as OutputFormat)}
                                                  className="bg-gray-700/50 border border-gray-600/50 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-transparent"
                                                >
                                                  <option value="text">Plain Text</option>
                                                  <option value="json">JSON</option>
                                                  <option value="xml">XML</option>
                                                </select>
                                              </div>
                                              
                                              {/* Reset to Original Format Button */}
                                              {messageDisplayFormats[message.id] && messageDisplayFormats[message.id] !== message.format && (
                                              <button
                                                  onClick={() => handleFormatConversion(message.id, message.format || 'text')}
                                                  className="p-1 hover:bg-white/10 rounded-lg transition-colors group"
                                                  title="Reset to original format"
                                                >
                                                  <span className="text-xs text-white/60 group-hover:text-white">Reset</span>
                                                </button>
                                              )}
                                              
                                              <button
                                                onClick={() => copyToClipboard(smartFormatContent(
                                                  message.rawResponse?.enhancedPrompt || enhancedPromptContent, 
                                                  getMessageDisplayFormat(message)
                                                ))}
                                                className="p-1 hover:bg-white/10 rounded-lg transition-colors group"
                                                title="Copy prompt to clipboard"
                                              >
                                                <Copy className="w-3 h-3 text-white/60 group-hover:text-white" />
                                              </button>
                                              <button
                                                onClick={() => openShareModal(smartFormatContent(
                                                  message.rawResponse?.enhancedPrompt || enhancedPromptContent, 
                                                  getMessageDisplayFormat(message)
                                                ))}
                                                className="p-1 hover:bg-white/10 rounded-lg transition-colors group"
                                                title="Share prompt with other models"
                                              >
                                                <Share2 className="w-3 h-3 text-white/60 group-hover:text-white" />
                                              </button>
                                            </div>
                                          </div>
                                        </div>
                                        
                                        <ReactMarkdown 
                                          remarkPlugins={[remarkGfm]}
                                          components={{
                                            h1: ({children, ...props}) => createAISectionHeader(Sparkles, "text-cyan-400", children),
                                            h2: ({children, ...props}) => createAISectionHeader(Lightbulb, "text-yellow-400", children),
                                            h3: ({children, ...props}) => createAISectionHeader(Target, "text-green-400", children),
                                            h4: ({children, ...props}) => createAISectionHeader(Code, "text-purple-400", children),
                                            p: ({children, ...props}) => <p className="text-white text-sm leading-relaxed mb-2">{children}</p>,
                                            code: ({children, className, ...props}) => <code className={`${className} text-white text-sm`} {...props}>{children}</code>
                                          }}
                                        >
                                          {afterEnhancedPrompt}
                                        </ReactMarkdown>
                                      </>
                                    );
                                  }
                                  
                                  // If no Enhanced Prompt found, render normally
                                  return (
                                    <ReactMarkdown 
                                      remarkPlugins={[remarkGfm]}
                                      components={{
                                        h1: ({children, ...props}) => createAISectionHeader(Sparkles, "text-cyan-400", children),
                                        h2: ({children, ...props}) => createAISectionHeader(Lightbulb, "text-yellow-400", children),
                                        h3: ({children, ...props}) => createAISectionHeader(Target, "text-green-400", children),
                                        h4: ({children, ...props}) => createAISectionHeader(Code, "text-purple-400", children),
                                        p: ({children, ...props}) => <p className="text-white text-sm leading-relaxed mb-2">{children}</p>,
                                        code: ({children, className, ...props}) => <code className={`${className} text-white text-sm`} {...props}>{children}</code>
                                      }}
                                    >
                                      {content}
                                    </ReactMarkdown>
                                  );
                                })()}
                              </div>
                              
                              {/* Action Icons for AI Messages - positioned below text */}
                              <div className="flex items-center space-x-1 sm:space-x-2 mt-1.5 sm:mt-2 sm:mt-3">
                                <button
                                  onClick={() => copyToClipboard(message.content)}
                                  className="p-0.5 sm:p-1 sm:p-1.5 sm:p-2.5 hover:bg-white/10 rounded-lg transition-colors group touch-target"
                                  title="Copy to clipboard"
                                  aria-label="Copy to clipboard"
                                >
                                  <Copy className="w-2 h-2 sm:w-2.5 sm:h-2.5 sm:w-3 sm:h-3 sm:w-5 sm:h-5 text-white/60 group-hover:text-cyan-400" />
                                </button>
                                <button
                                  onClick={() => openShareModal(message.content)}
                                  className="p-0.5 sm:p-1 sm:p-1.5 sm:p-2.5 hover:bg-white/10 rounded-lg transition-colors group touch-target"
                                  title="Share with other models"
                                  aria-label="Share with other models"
                                >
                                  <Share2 className="w-2 h-2 sm:w-2.5 sm:h-2.5 sm:w-3 sm:h-3 sm:w-5 sm:h-5 text-white/60 group-hover:text-cyan-400" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {isTyping && (
                  <div className="flex justify-start mb-2 sm:mb-3">
                    <div className="flex items-start space-x-2 max-w-[75%] ml-6 sm:ml-8 sm:ml-12">
                      <div className="w-4 h-4 sm:w-5 sm:h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 shadow-lg flex items-center justify-center flex-shrink-0">
                        <img 
                          src="/logo.png" 
                          alt="Promptly Logo" 
                          className="w-2 h-2 sm:w-3 sm:h-3 sm:w-4 sm:h-4 filter brightness-0 invert"
                        />
                      </div>
                      <div className="flex space-x-1">
                        <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce"></div>
                        <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Configuration Panel */}
            {/* Configuration Controls Row - Mobile Optimized */}
          <div className="flex items-center justify-center gap-1 sm:gap-1 sm:gap-1.5 overflow-x-auto overflow-y-visible pb-0.5 sm:pb-1 sm:pb-1.5 mb-0.5 sm:mb-1 scrollbar-hide">
              {/* Role Selector */}
              <div className="relative dropdown-container">
                <button
                  ref={roleButtonRef}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowRoleSelector(!showRoleSelector);
                    setShowFormatSelector(false);
                    setShowLengthSelector(false);
                    setShowTuningSelector(false);
                    setShowModelSelector(false);
                  }}
                  className="flex items-center space-x-1 sm:space-x-1.5 md:space-x-0 text-white/80 hover:text-white transition-colors duration-200 cursor-pointer touch-target whitespace-nowrap md:rounded-full md:w-16 md:h-10 md:justify-center md:bg-white/5 md:hover:bg-white/10"
                  title="Role"
                  aria-label="Role Selector"
                >
                  <span className="text-white text-xs sm:text-xs md:text-xs md:font-medium" style={{ fontSize: '0.65rem' }}>Role</span>
                  <ChevronDown className="w-2 h-2 sm:w-3 sm:h-3 sm:w-3.5 sm:h-3.5 md:w-3 md:h-3 text-white/60" />
                </button>
                
                
                {/* Role Dropdown */}
                {showRoleSelector && (
                  <div 
                    className="fixed w-32 bg-black/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl p-1 z-[100]"
                    style={getDropdownPosition(roleButtonRef, "w-32")}
                  >
                    {roleOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRole(option.value as Role);
                          setShowRoleSelector(false);
                        }}
                        className={`w-full flex items-center space-x-2 p-1.5 hover:bg-white/10 rounded-lg transition-colors text-left ${
                          selectedRole === option.value ? 'bg-blue-600/20 border border-blue-500/30' : ''
                        }`}
                      >
                        <option.icon className="w-3 h-3 text-white/60" />
                        <div>
                          <div className="text-xs font-medium text-white">{option.label}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Model Selector */}
              <div className="relative flex-shrink-0 dropdown-container">
                <button
                  ref={modelButtonRef}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowRoleSelector(false);
                    setShowFormatSelector(false);
                    setShowLengthSelector(false);
                    setShowTuningSelector(false);
                    setShowModelSelector(!showModelSelector);
                  }}
                  className="flex items-center space-x-1 sm:space-x-1.5 md:space-x-0 text-white/80 hover:text-white transition-colors duration-200 cursor-pointer touch-target whitespace-nowrap md:rounded-full md:w-16 md:h-10 md:justify-center md:bg-white/5 md:hover:bg-white/10"
                  title="Model"
                  aria-label="Model Selector"
                >
                  <span className="text-white text-xs sm:text-xs md:text-xs md:font-medium" style={{ fontSize: '0.65rem' }}>Model</span>
                  <ChevronDown className="w-2 h-2 sm:w-3 sm:h-3 sm:w-3.5 sm:h-3.5 md:w-3 md:h-3 text-white/60" />
                </button>
                
                {/* Model Dropdown */}
                {showModelSelector && (
        <div 
          className="fixed w-48 bg-black/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl p-1 z-[100] max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-500 scrollbar-track-gray-800"
          style={{
            ...getDropdownPosition(modelButtonRef, "w-48"),
            scrollbarWidth: 'thin',
            scrollbarColor: '#6b7280 #374151'
          }}
        >
                    <div className="text-xs font-semibold text-white/70 mb-2 px-1 uppercase tracking-wide">Popular LLMs</div>
                    <div className="grid grid-cols-1 gap-0.5 mb-2">
                      {['chatgpt', 'claude', 'gemini', 'groq', 'qwen'].map((model) => (
                        <button
                          key={model}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedModel(model as AIModel);
                            setShowModelSelector(false);
                          }}
                          className={`w-full flex items-center space-x-2 p-1.5 hover:bg-white/10 rounded-lg transition-colors text-left ${
                            selectedModel === model ? 'bg-blue-600/20 border border-blue-500/30' : ''
                          }`}
                        >
                          <Code className="w-3 h-3 text-white/60" />
                          <div>
                            <div className="text-xs font-medium text-white">{model.charAt(0).toUpperCase() + model.slice(1)}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                    
                    <div className="text-xs font-semibold text-white/70 mb-2 px-1 uppercase tracking-wide">Coding Tools</div>
                    <div className="grid grid-cols-1 gap-0.5 mb-2">
                      {['bolt.new', 'v0.dev', 'lovable', 'trae', 'minimax', 'cursor', 'github-copilot', 'replit', 'codespaces'].map((model) => (
                        <button
                          key={model}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedModel(model as AIModel);
                            setShowModelSelector(false);
                          }}
                          className={`w-full flex items-center space-x-2 p-1.5 hover:bg-white/10 rounded-lg transition-colors text-left ${
                            selectedModel === model ? 'bg-blue-600/20 border border-blue-500/30' : ''
                          }`}
                        >
                          <Code className="w-3 h-3 text-white/60" />
                          <div>
                            <div className="text-xs font-medium text-white">{model}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                    
                    <div className="text-xs font-semibold text-white/70 mb-2 px-1 uppercase tracking-wide">AI Models</div>
                    <div className="grid grid-cols-1 gap-0.5 mb-2">
                      {['perplexity', 'anthropic', 'openai', 'mistral', 'llama', 'codellama', 'phind', 'poe', 'bard', 'bing', 'duckduckgo'].map((model) => (
                        <button
                          key={model}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedModel(model as AIModel);
                            setShowModelSelector(false);
                          }}
                          className={`w-full flex items-center space-x-2 p-1.5 hover:bg-white/10 rounded-lg transition-colors text-left ${
                            selectedModel === model ? 'bg-blue-600/20 border border-blue-500/30' : ''
                          }`}
                        >
                          <Code className="w-3 h-3 text-white/60" />
                          <div>
                            <div className="text-xs font-medium text-white">{model.charAt(0).toUpperCase() + model.slice(1)}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                    
                    <div className="text-xs font-semibold text-white/70 mb-2 px-1 uppercase tracking-wide">Image Generation</div>
                    <div className="grid grid-cols-1 gap-0.5">
                      {['dalle', 'midjourney', 'stable-diffusion', 'leonardo', 'runway', 'pika', 'sora', 'firefly'].map((model) => (
                        <button
                          key={model}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedModel(model as AIModel);
                            setShowModelSelector(false);
                          }}
                          className={`w-full flex items-center space-x-2 p-1.5 hover:bg-white/10 rounded-lg transition-colors text-left ${
                            selectedModel === model ? 'bg-blue-600/20 border border-blue-500/30' : ''
                          }`}
                        >
                          <Image className="w-3 h-3 text-white/60" />
                          <div>
                            <div className="text-xs font-medium text-white">{model.charAt(0).toUpperCase() + model.slice(1)}</div>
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
                  ref={lengthButtonRef}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowLengthSelector(!showLengthSelector);
                    setShowRoleSelector(false);
                    setShowFormatSelector(false);
                    setShowTuningSelector(false);
                    setShowModelSelector(false);
                  }}
                  className="flex items-center space-x-1 sm:space-x-1.5 md:space-x-0 text-white/80 hover:text-white transition-colors duration-200 cursor-pointer touch-target whitespace-nowrap md:rounded-full md:w-16 md:h-10 md:justify-center md:bg-white/5 md:hover:bg-white/10"
                  title="Length"
                  aria-label="Length Selector"
                >
                  <span className="text-white text-xs sm:text-xs md:text-xs md:font-medium" style={{ fontSize: '0.65rem' }}>Length</span>
                  <ChevronDown className="w-2 h-2 sm:w-3 sm:h-3 sm:w-3.5 sm:h-3.5 md:w-3 md:h-3 text-white/60" />
                </button>
                
                {/* Length Dropdown */}
                {showLengthSelector && (
                  <div 
                    className="fixed w-32 bg-black/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl p-1 z-[100]"
                    style={getDropdownPosition(lengthButtonRef, "w-32")}
                  >
                    {lengthOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={(e) => {
                          e.stopPropagation();
                          setResponseLength(option.value as ResponseLength);
                          setShowLengthSelector(false);
                        }}
                        className={`w-full flex items-center space-x-2 p-1.5 hover:bg-white/10 rounded-lg transition-colors text-left ${
                          responseLength === option.value ? 'bg-blue-600/20 border border-blue-500/30' : ''
                        }`}
                      >
                        <option.icon className="w-3 h-3 text-white/60" />
                        <div>
                          <div className="text-xs font-medium text-white">{option.label}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Tone Selector */}
              <div className="relative dropdown-container">
                <button
                  ref={tuningButtonRef}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowTuningSelector(!showTuningSelector);
                    setShowRoleSelector(false);
                    setShowFormatSelector(false);
                    setShowLengthSelector(false);
                    setShowModelSelector(false);
                  }}
                  className="flex items-center space-x-1 sm:space-x-1.5 md:space-x-0 text-white/80 hover:text-white transition-colors duration-200 cursor-pointer touch-target whitespace-nowrap md:rounded-full md:w-16 md:h-10 md:justify-center md:bg-white/5 md:hover:bg-white/10"
                  title="Tone"
                  aria-label="Tone Selector"
                >
                  <span className="text-white text-xs sm:text-xs md:text-xs md:font-medium" style={{ fontSize: '0.65rem' }}>Tone</span>
                  <ChevronDown className="w-2 h-2 sm:w-3 sm:h-3 sm:w-3.5 sm:h-3.5 md:w-3 md:h-3 text-white/60" />
                </button>
                
                {/* Tuning Dropdown */}
                {showTuningSelector && (
                  <div 
                    className="fixed w-32 bg-black/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl p-1 z-[100]"
                    style={getDropdownPosition(tuningButtonRef, "w-32")}
                  >
                    {tuningOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTuningOption(option.value as TuningOption);
                          setShowTuningSelector(false);
                        }}
                        className={`w-full flex items-center space-x-2 p-1.5 hover:bg-white/10 rounded-lg transition-colors text-left ${
                          tuningOption === option.value ? 'bg-blue-600/20 border border-blue-500/30' : ''
                        }`}
                      >
                        <option.icon className="w-3 h-3 text-white/60" />
                        <div>
                          <div className="text-xs font-medium text-white">{option.label}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Format Selector */}
              <div className="relative dropdown-container">
                <button
                  ref={formatButtonRef}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowFormatSelector(!showFormatSelector);
                    setShowRoleSelector(false);
                    setShowLengthSelector(false);
                    setShowTuningSelector(false);
                    setShowModelSelector(false);
                  }}
                  className="flex items-center space-x-1 sm:space-x-1.5 md:space-x-0 text-white/80 hover:text-white transition-colors duration-200 cursor-pointer touch-target whitespace-nowrap md:rounded-full md:w-16 md:h-10 md:justify-center md:bg-white/5 md:hover:bg-white/10"
                  title="Format"
                  aria-label="Format Selector"
                >
                  <span className="text-white text-xs sm:text-xs md:text-xs md:font-medium" style={{ fontSize: '0.65rem' }}>Format</span>
                  <ChevronDown className="w-2 h-2 sm:w-3 sm:h-3 sm:w-3.5 sm:h-3.5 md:w-3 md:h-3 text-white/60" />
                </button>
                
                {/* Format Dropdown */}
                {showFormatSelector && (
                  <div 
                    className="fixed w-32 bg-black/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl p-1 z-[100]"
                    style={getDropdownPosition(formatButtonRef, "w-32")}
                  >
                    {formatOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOutputFormat(option.value as OutputFormat);
                          setShowFormatSelector(false);
                        }}
                        className={`w-full flex items-center space-x-2 p-1.5 hover:bg-white/10 rounded-lg transition-colors text-left ${
                          outputFormat === option.value ? 'bg-blue-600/20 border border-blue-500/30' : ''
                        }`}
                      >
                        <option.icon className="w-3 h-3 text-white/60" />
                        <div>
                          <div className="text-xs font-medium text-white">{option.label}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

              {/* Voice Input Indicator */}
              {isRecording && (
                <div className="mb-2 sm:mb-3 p-2 sm:p-3 sm:p-4 bg-red-500/20 border border-red-500/30 rounded-full flex items-center justify-center space-x-2 sm:space-x-3">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 sm:w-3 sm:h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-xs sm:text-sm sm:text-base font-medium text-red-400">Listening...</span>
                  <span className="text-xs sm:text-sm text-white/60 truncate max-w-24 sm:max-w-32 sm:max-w-none">{transcript}</span>
                </div>
              )}

              {/* Input Area */}
              <div className="flex items-center justify-center px-1.5 sm:px-2 sm:px-3 mb-3 sm:mb-4 sm:mb-6">
                <div className="relative flex-1 max-w-2xl">
                  <textarea
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Describe what you want to create or accomplish..."
                    className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-2.5 sm:px-3 sm:px-5 py-1.5 sm:py-2 sm:py-3 pr-14 sm:pr-16 sm:pr-20 text-white placeholder-white/40 resize-none focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-transparent transition-all duration-200 text-xs sm:text-sm"
                    rows={1}
                    style={{ minHeight: '28px', maxHeight: '102px' }}
                  />
                  
                  {/* Voice Input Button - Inside textarea */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleListening();
                    }}
                    disabled={isGenerating}
                    className={`absolute right-8 sm:right-10 sm:right-12 top-1/2 transform -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 sm:w-8 sm:h-8 rounded-full transition-all duration-300 flex items-center justify-center backdrop-blur-sm ${
                      isListening 
                        ? 'bg-red-500/90 hover:bg-red-600/90 text-white shadow-lg shadow-red-500/25 border border-red-400/30' 
                        : 'bg-white/15 hover:bg-white/25 text-white/80 hover:text-white shadow-md hover:shadow-lg border border-white/20 hover:border-white/30'
                    } disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95`}
                    title={isListening ? 'Stop recording' : 'Start voice input'}
                    aria-label={isListening ? 'Stop recording' : 'Start voice input'}
                  >
                    {isListening ? (
                      <MicOff className="w-2.5 h-2.5 sm:w-3 sm:h-3 sm:w-4 sm:h-4" />
                    ) : (
                      <Mic className="w-2.5 h-2.5 sm:w-3 sm:h-3 sm:w-4 sm:h-4" />
                    )}
                  </button>
                  
                  {/* Send Button - Inside textarea */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSendMessage();
                    }}
                    disabled={!inputValue.trim() || isGenerating}
                    className="absolute right-1 sm:right-1.5 sm:right-2.5 top-1/2 transform -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 disabled:from-gray-500/60 disabled:to-gray-600/60 text-white rounded-full transition-all duration-300 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:shadow-cyan-500/25 flex items-center justify-center backdrop-blur-sm border border-cyan-400/20 hover:border-cyan-300/40 hover:scale-105 active:scale-95 disabled:hover:scale-100"
                    aria-label="Send message"
                  >
                    <Send className="w-2.5 h-2.5 sm:w-3 sm:h-3 sm:w-4 sm:h-4" />
                  </button>
              </div>
          </div>
        </div>
      </div>
      
      {/* Share Modal */}
      <ShareModal 
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        content={shareContent}
      />
    </div>
  );
}