'use client';

import { useState } from 'react';
import { X, MessageSquare, Image, Mic, Video, Copy, Check } from 'lucide-react';

interface Model {
  value: string;
  label: string;
  icon: any;
  desc: string;
  category: 'chat' | 'image' | 'audio' | 'video';
}

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
}

const modelCategories = {
  chat: {
    title: 'Chat & Text Models',
    icon: MessageSquare,
    color: 'text-blue-400'
  },
  image: {
    title: 'Image Generation Models',
    icon: Image,
    color: 'text-green-400'
  },
  audio: {
    title: 'Audio Models',
    icon: Mic,
    color: 'text-purple-400'
  },
  video: {
    title: 'Video Models',
    icon: Video,
    color: 'text-red-400'
  }
};

const allModels: Model[] = [
  // Chat Models
  { value: 'chatgpt', label: 'ChatGPT', icon: MessageSquare, desc: 'OpenAI GPT model', category: 'chat' },
  { value: 'claude', label: 'Claude', icon: MessageSquare, desc: 'Anthropic AI model', category: 'chat' },
  { value: 'gemini', label: 'Gemini', icon: MessageSquare, desc: 'Google AI model', category: 'chat' },
  { value: 'groq', label: 'Groq', icon: MessageSquare, desc: 'Fast & efficient LLM', category: 'chat' },
  { value: 'qwen', label: 'Qwen', icon: MessageSquare, desc: 'Alibaba AI model', category: 'chat' },
  { value: 'perplexity', label: 'Perplexity', icon: MessageSquare, desc: 'Search-enhanced AI', category: 'chat' },
  { value: 'anthropic', label: 'Anthropic', icon: MessageSquare, desc: 'Anthropic AI models', category: 'chat' },
  { value: 'openai', label: 'OpenAI', icon: MessageSquare, desc: 'OpenAI models', category: 'chat' },
  { value: 'mistral', label: 'Mistral', icon: MessageSquare, desc: 'Mistral AI models', category: 'chat' },
  { value: 'llama', label: 'Llama', icon: MessageSquare, desc: 'Meta AI models', category: 'chat' },
  { value: 'codellama', label: 'CodeLlama', icon: MessageSquare, desc: 'Code-focused LLM', category: 'chat' },
  { value: 'phind', label: 'Phind', icon: MessageSquare, desc: 'AI search assistant', category: 'chat' },
  { value: 'poe', label: 'Poe', icon: MessageSquare, desc: 'Quora AI platform', category: 'chat' },
  { value: 'bard', label: 'Bard', icon: MessageSquare, desc: 'Google Bard AI', category: 'chat' },
  { value: 'bing', label: 'Bing', icon: MessageSquare, desc: 'Microsoft Bing AI', category: 'chat' },
  { value: 'duckduuckgo', label: 'DuckDuckGo', icon: MessageSquare, desc: 'DuckDuckGo AI', category: 'chat' },
  { value: 'bolt.new', label: 'Bolt.new', icon: MessageSquare, desc: 'AI-powered code generation', category: 'chat' },
  { value: 'v0.dev', label: 'v0.dev', icon: MessageSquare, desc: 'Vercel AI UI generator', category: 'chat' },
  { value: 'lovable', label: 'Lovable', icon: MessageSquare, desc: 'AI code assistant', category: 'chat' },
  { value: 'trae', label: 'TRAE', icon: MessageSquare, desc: 'AI coding platform', category: 'chat' },
  { value: 'minimax', label: 'MiniMAX', icon: MessageSquare, desc: 'AI development tools', category: 'chat' },
  { value: 'cursor', label: 'Cursor', icon: MessageSquare, desc: 'AI-powered code editor', category: 'chat' },
  { value: 'github-copilot', label: 'GitHub Copilot', icon: MessageSquare, desc: 'AI pair programmer', category: 'chat' },
  { value: 'replit', label: 'Replit', icon: MessageSquare, desc: 'AI coding workspace', category: 'chat' },
  { value: 'codespaces', label: 'GitHub Codespaces', icon: MessageSquare, desc: 'Cloud development environment', category: 'chat' },
  
  // Image Models
  { value: 'dalle', label: 'DALL-E', icon: Image, desc: 'OpenAI image generation', category: 'image' },
  { value: 'midjourney', label: 'Midjourney', icon: Image, desc: 'Advanced image AI', category: 'image' },
  { value: 'stable-diffusion', label: 'Stable Diffusion', icon: Image, desc: 'Open source image AI', category: 'image' },
  { value: 'leonardo', label: 'Leonardo', icon: Image, desc: 'AI art generation', category: 'image' },
  { value: 'firefly', label: 'Firefly', icon: Image, desc: 'Adobe AI generation', category: 'image' },
  
  // Audio Models
  { value: 'whisper', label: 'Whisper', icon: Mic, desc: 'OpenAI speech recognition', category: 'audio' },
  { value: 'elevenlabs', label: 'ElevenLabs', icon: Mic, desc: 'AI voice generation', category: 'audio' },
  { value: 'suno', label: 'Suno', icon: Mic, desc: 'AI music generation', category: 'audio' },
  
  // Video Models
  { value: 'runway', label: 'Runway', icon: Video, desc: 'AI video generation', category: 'video' },
  { value: 'pika', label: 'Pika', icon: Video, desc: 'AI video creation', category: 'video' },
  { value: 'sora', label: 'Sora', icon: Video, desc: 'OpenAI video generation', category: 'video' },
];

export default function ShareModal({ isOpen, onClose, content }: ShareModalProps) {
  const [copiedModel, setCopiedModel] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyPromptForModel = async (model: Model) => {
    try {
      // Create a formatted prompt for the specific model
      const formattedPrompt = `Here's a prompt generated by Promptly AI:\n\n${content}\n\nPlease use this prompt to generate the best possible response.`;
      
      await navigator.clipboard.writeText(formattedPrompt);
      setCopiedModel(model.value);
      
      // Reset copied state after 2 seconds
      setTimeout(() => setCopiedModel(null), 2000);
    } catch (err) {
      console.error('Failed to copy prompt:', err);
    }
  };

  const groupedModels = allModels.reduce((acc, model) => {
    if (!acc[model.category]) {
      acc[model.category] = [];
    }
    acc[model.category].push(model);
    return acc;
  }, {} as Record<string, Model[]>);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-black/95 border border-white/20 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div>
            <h2 className="text-xl font-semibold text-white">Share Prompt with Other AI Models</h2>
            <p className="text-white/60 text-sm mt-1">Copy this prompt to use with other AI models for better results</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Original Prompt Preview */}
          <div className="mb-6 p-4 bg-white/5 rounded-lg border border-white/10">
            <h3 className="text-sm font-medium text-white/80 mb-2">Generated Prompt Preview:</h3>
            <div className="text-sm text-white/60 max-h-32 overflow-y-auto">
              {content.length > 300 ? `${content.substring(0, 300)}...` : content}
            </div>
          </div>

          {/* Model Categories */}
          {Object.entries(groupedModels).map(([category, models]) => {
            const categoryInfo = modelCategories[category as keyof typeof modelCategories];
            const CategoryIcon = categoryInfo.icon;
            
            return (
              <div key={category} className="mb-8">
                <div className="flex items-center space-x-3 mb-4">
                  <CategoryIcon className={`w-5 h-5 ${categoryInfo.color}`} />
                  <h3 className="text-lg font-semibold text-white">{categoryInfo.title}</h3>
                  <span className="text-white/40 text-sm">({models.length} models)</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {models.map((model) => (
                    <div
                      key={model.value}
                      className="p-4 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-all duration-200 group cursor-pointer"
                      onClick={() => copyPromptForModel(model)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <model.icon className="w-5 h-5 text-white/60 group-hover:text-white" />
                          <div>
                            <h4 className="font-medium text-white group-hover:text-white/90">{model.label}</h4>
                            <p className="text-xs text-white/60 group-hover:text-white/70">{model.desc}</p>
                          </div>
                        </div>
                        
                        <button
                          className={`p-1.5 rounded-lg transition-colors ${
                            copiedModel === model.value 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            copyPromptForModel(model);
                          }}
                        >
                          {copiedModel === model.value ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/10 bg-white/5">
          <div className="flex items-center justify-between">
            <p className="text-white/60 text-sm">
              Click on any model to copy the prompt formatted for that specific AI model
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
