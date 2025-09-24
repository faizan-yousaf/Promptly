'use client';

import Link from 'next/link';
import { useRef, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { Button } from "@/components/ui/Button"
import LightRays from '@/components/LightRays'
import { Send, Mic, MicOff } from 'lucide-react'
import StarBorder from '@/components/StarBorder'

interface HeroSectionProps {
  mousePosition: { x: number; y: number };
}

export default function HeroSection({ mousePosition }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { isSignedIn, isLoaded } = useAuth();
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const router = useRouter();

  // Hero mini-input states
  const [heroInput, setHeroInput] = useState('');
  const [isClient, setIsClient] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  // Detect device type for optimized rendering
  useEffect(() => {
    const checkDevice = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  // Client flag
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Initialize lightweight speech recognition for hero input
  useEffect(() => {
    if (!isClient) return;
    if (typeof window === 'undefined') return;
    if (!('webkitSpeechRecognition' in window || (window as any).SpeechRecognition)) return;

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognitionInstance = new SpeechRecognition();
    recognitionInstance.continuous = true;
    recognitionInstance.interimResults = true;
    recognitionInstance.lang = 'en-US';

    recognitionInstance.onstart = () => {
      setIsRecording(true);
    };
    recognitionInstance.onresult = (event: any) => {
      let result = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        result += t;
      }
      setHeroInput(prev => (prev ? prev + ' ' : '') + result.trim());
    };
    recognitionInstance.onerror = () => {
      setIsRecording(false);
      setIsListening(false);
    };
    recognitionInstance.onend = () => {
      setIsRecording(false);
      if (isListening) recognitionInstance.start();
    };

    setRecognition(recognitionInstance);
  }, [isClient, isListening]);

  const toggleListening = () => {
    if (!recognition) return;
    if (isListening) {
      setIsListening(false);
      recognition.stop();
    } else {
      setIsListening(true);
      recognition.start();
    }
  };

  const handleHeroSubmit = () => {
    if (!heroInput.trim()) return;
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('prefillInput', heroInput.trim());
      }
    } catch {}
    router.push('/chat');
  };

  return (
    <section 
      ref={heroRef} 
      className="relative min-h-screen flex items-center justify-center px-3 sm:px-4 md:px-6 lg:px-8 xl:px-12 z-10"
    >
      {/* WebGL Light Rays Background - Optimized for mobile */}
      <div className="absolute inset-0 z-0">
        <LightRays
          raysOrigin="top-center"
          raysColor="#00ffff"
          raysSpeed={isMobile ? 2.0 : 1.5}
          lightSpread={isMobile ? 1.5 : 0.8}
          rayLength={isMobile ? 2.5 : 1.2}
          followMouse={!isMobile}
          mouseInfluence={0}
          noiseAmount={isMobile ? 0.15 : 0.1}
          distortion={isMobile ? 0.08 : 0.05}
          className="custom-rays"
        />
      </div>
      
      {/* Enhanced overlay for better text readability */}
      <div className={`absolute inset-0 z-5 ${isMobile ? 'bg-gradient-to-b from-black/10 via-black/5 to-black/15' : 'bg-gradient-to-b from-black/20 via-black/10 to-black/30'}`}></div>
      
      {/* Main content container with improved responsive design */}
      <div className="relative z-20 text-center max-w-7xl mx-auto w-full">
        <div className="mb-6 sm:mb-8 md:mb-10 lg:mb-12">
          {/* Main heading with fluid typography and gradient text */}
          <h1 className="font-sans text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-bold mb-2 sm:mb-3 md:mb-5 tracking-tight leading-tight">
            <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
              Promptly
            </span>
          </h1>
          
          {/* Description */}
          <p className="font-sans text-sm sm:text-base md:text-lg lg:text-xl text-gray-300 max-w-xs sm:max-w-md md:max-w-2xl lg:max-w-3xl xl:max-w-4xl mx-auto leading-relaxed sm:leading-loose px-2 sm:px-0">
            Transform your ideas into professional prompts with advanced AI technology
          </p>
        </div>
        
        {/* Mini chat input box */}
        <div className="mx-auto mt-6 sm:mt-8 md:mt-10 w-full max-w-3xl">
          <div className="relative rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl">
            <div className="px-4 sm:px-5 py-3 sm:py-4">
              <input
                type="text"
                value={heroInput}
                onChange={(e) => setHeroInput(e.target.value)}
                placeholder="Make me a landing page, summarize notes, draft an email..."
                className="w-full bg-transparent text-white placeholder-white/50 outline-none text-sm sm:text-base"
              />
            </div>
            <div className="flex items-center justify-between px-3 sm:px-4 pb-3 sm:pb-4">
              <div className="flex items-center gap-2">
                <button className="text-[11px] sm:text-xs text-white/70 bg-white/10 hover:bg-white/15 border border-white/20 px-2.5 py-1 rounded-lg">Tools</button>
                <button className="text-[11px] sm:text-xs text-white/70 bg-white/10 hover:bg-white/15 border border-white/20 px-2.5 py-1 rounded-lg">Import</button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleListening}
                  className={`p-2 rounded-xl transition-colors ${isListening ? 'bg-red-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'} border border-white/20`}
                  title={isListening ? 'Stop voice input' : 'Start voice input'}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
                <button
                  onClick={handleHeroSubmit}
                  disabled={!heroInput.trim()}
                  className="p-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-black disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed"
                  title="Send"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Button with responsive sizing */}
        <div className="mt-5 sm:mt-6 md:mt-8 lg:mt-10">
          {isLoaded && isSignedIn ? (
            <Link href="/chat" target="_blank">
              <StarBorder
                as="div"
                className="cursor-pointer inline-block text-[4px] sm:text-[5px] md:text-[6px] lg:text-[7px] px-1 sm:px-1 md:px-1.5 py-0.5 sm:py-0.5 md:py-0.5 transition-all duration-300 hover:scale-105 active:scale-95"
                color="cyan"
                speed="5s"
              >
                Get Started
              </StarBorder>
            </Link>
          ) : (
            <Link href="/sign-up">
              <StarBorder
                as="div"
                className="cursor-pointer inline-block text-[4px] sm:text-[5px] md:text-[6px] lg:text-[7px] px-1 sm:px-1 md:px-1.5 py-0.5 sm:py-0.5 md:py-0.5 transition-all duration-300 hover:scale-105 active:scale-95"
                color="cyan"
                speed="5s"
              >
                Get Started
              </StarBorder>
            </Link>
          )}
        </div>
        
        {/* Additional mobile-optimized content */}
        {isMobile && (
          <div className="mt-6 text-xs text-gray-400 max-w-xs mx-auto">
            <p>Tap to start generating AI prompts</p>
          </div>
        )}
      </div>
    </section>
  );
}