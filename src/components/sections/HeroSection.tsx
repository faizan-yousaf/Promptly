'use client';

import Link from 'next/link';
import { useRef, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { Button } from "@/components/ui/Button"
import LightRays from '@/components/LightRays'
import { Send, Mic, MicOff, Users } from 'lucide-react'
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
  
  // Typing effect states
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showCursor, setShowCursor] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [textIndex, setTextIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  const headings = [
    'Create Perfect AI Prompts',
    'Boost Your AI Results',
    'Master Prompt Engineering',
    'Unlock AI Potential',
    'Generate Better Content',
    'Transform Ideas into Reality'
  ];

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

  // Cycling typing effect
  useEffect(() => {
    if (!isClient) return;

    const typingInterval = setInterval(() => {
      const currentText = headings[textIndex];
      
      if (isPaused) {
        // Pause for 0.3 seconds after deleting
        setTimeout(() => setIsPaused(false), 300);
        return;
      }
      
      if (!isDeleting) {
        // Typing forward
        if (currentIndex < currentText.length) {
          setDisplayedText(currentText.slice(0, currentIndex + 1));
          setCurrentIndex(currentIndex + 1);
        } else {
          // Finished typing, wait 2 seconds then start deleting
          setTimeout(() => {
            setIsDeleting(true);
          }, 2000);
        }
      } else {
        // Deleting backward - much faster speed
        if (currentIndex > 0) {
          setDisplayedText(currentText.slice(0, currentIndex - 1));
          setCurrentIndex(currentIndex - 1);
        } else {
          // Finished deleting, move to next text
          setIsDeleting(false);
          setIsPaused(true);
          setTextIndex((textIndex + 1) % headings.length);
        }
      }
    }, isDeleting ? 30 : 60); // Much faster: 30ms erasing, 60ms typing per character

    return () => clearInterval(typingInterval);
  }, [currentIndex, textIndex, isDeleting, isPaused, isClient, headings]);

  // Cursor blinking effect
  useEffect(() => {
    if (!isClient) return;

    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 400); // Blink every 400ms for smoother effect

    return () => clearInterval(cursorInterval);
  }, [isClient]);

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
    
    // Store the prompt for later use
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('prefillInput', heroInput.trim());
        localStorage.setItem('autoSendPrompt', 'true'); // Flag to auto-send after login
      }
    } catch {}
    
    // Check authentication status
    if (isLoaded) {
      if (isSignedIn) {
        // User is logged in, go directly to chat
        router.push('/chat');
      } else {
        // User is not logged in, redirect to sign-in
        router.push('/sign-in');
      }
    }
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
        <div className="mb-6 sm:mb-8 md:mb-10 lg:mb-12 mt-12 sm:mt-16 md:mt-20 lg:mt-24">
          {/* Main brand name - larger and more prominent */}
          <h1 className="font-sans text-5xl xs:text-6xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] font-black mb-3 sm:mb-4 md:mb-6 tracking-tight leading-[0.8]">
            <span className="text-white drop-shadow-2xl">
              Promptly
            </span>
          </h1>
          
          {/* Compelling headline - smaller */}
          <h2 className="font-mono text-base sm:text-lg md:text-xl lg:text-2xl font-medium mb-4 sm:mb-6 text-gray-300 leading-tight tracking-wide">
            {displayedText}
            <span className={`inline-block w-0.5 h-6 bg-gray-300 ml-1 ${showCursor ? 'opacity-100' : 'opacity-0'} transition-opacity duration-100`}></span>
          </h2>
          
          {/* Value proposition - smaller and subtle */}
          <p className="font-sans text-xs sm:text-sm md:text-base text-gray-500 max-w-sm sm:max-w-md md:max-w-lg mx-auto leading-relaxed px-2 sm:px-0 tracking-wide -mt-2 sm:-mt-3 md:-mt-4">
            Join thousands of users who create better content with AI-powered prompt engineering
          </p>
        </div>
        
        {/* Mini chat input box */}
        <div className="mx-auto -mt-4 sm:-mt-3 md:-mt-3 w-full max-w-3xl">
          <div className="relative rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl">
            <div className="px-4 sm:px-5 py-3 sm:py-4">
              <input
                type="text"
                value={heroInput}
                onChange={(e) => setHeroInput(e.target.value)}
                placeholder="Paste your existing prompt or type a new one..."
                className="w-full bg-transparent text-white placeholder-white/60 outline-none text-sm sm:text-base"
              />
            </div>
            <div className="flex items-center justify-end px-3 sm:px-4 pb-3 sm:pb-4">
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

        {/* Social Proof Section - Smaller and more compact */}
        <div className="mt-3 sm:mt-4 md:mt-5 mb-0 sm:mb-1">
          <div className={`flex items-center justify-center gap-2 sm:gap-4 md:gap-6 text-xs sm:text-sm text-gray-400 ${
            isMobile ? 'flex-row flex-wrap' : 'flex-col sm:flex-row'
          }`}>
            <div className="flex items-center gap-1 sm:gap-2">
              <Users className={`${isMobile ? 'w-3 h-3' : 'w-5 h-5'} text-white`} />
              <span className="font-medium">1.2k+ users</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <div className={`flex text-yellow-400 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                ★★★★★
              </div>
              <span className="font-medium">4.9/5</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <div className={`${isMobile ? 'w-1.5 h-1.5' : 'w-2 h-2'} bg-green-400 rounded-full animate-pulse shadow-lg`}></div>
              <span className="font-medium">100% uptime</span>
            </div>
          </div>
        </div>

        {/* CTA Button - smaller and more compact */}
        <div className="mt-2 sm:mt-3 md:mt-4">
          {isLoaded && isSignedIn ? (
            <Link href="/chat" target="_blank">
              <StarBorder
                as="div"
                className="cursor-pointer inline-block text-[4px] sm:text-[5px] md:text-[6px] lg:text-[7px] px-1.5 sm:px-2 md:px-2.5 py-0.5 sm:py-1 md:py-1.5 transition-all duration-300 hover:scale-105 active:scale-95"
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
                className="cursor-pointer inline-block text-[4px] sm:text-[5px] md:text-[6px] lg:text-[7px] px-1.5 sm:px-2 md:px-2.5 py-0.5 sm:py-1 md:py-1.5 transition-all duration-300 hover:scale-105 active:scale-95"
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
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-400 mb-3 font-medium">✨ Trusted by professionals worldwide</p>
            <p className="text-xs text-gray-500">Tap above to start creating better AI prompts</p>
          </div>
        )}
      </div>
    </section>
  );
}