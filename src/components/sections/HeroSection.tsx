'use client';

import Link from 'next/link';
import { useRef, useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { Button } from "@/components/ui/Button"
import LightRays from '@/components/LightRays'
import StarBorder from '@/components/StarBorder'

interface HeroSectionProps {
  mousePosition: { x: number; y: number };
}

export default function HeroSection({ mousePosition }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { isSignedIn, isLoaded } = useAuth();
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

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
          {/* Main heading with fluid typography */}
          <h1 className="font-sans text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-bold text-white mb-3 sm:mb-4 md:mb-6 tracking-tight leading-tight">
            <span className="text-white bg-gradient-to-r from-white via-cyan-100 to-cyan-200 bg-clip-text text-transparent">
              Promptly
            </span>
          </h1>
          
          {/* Subheading with responsive sizing */}
          <h2 className="font-sans text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl font-semibold text-gray-200 mb-3 sm:mb-5 md:mb-6 tracking-tight leading-snug">
            AI-Powered Prompt Generator
          </h2>
          
          {/* Description with improved mobile readability */}
          <p className="font-sans text-sm sm:text-base md:text-lg lg:text-xl text-gray-300 max-w-xs sm:max-w-md md:max-w-2xl lg:max-w-3xl xl:max-w-4xl mx-auto leading-relaxed sm:leading-loose px-2 sm:px-0">
            Transform your ideas into professional prompts with advanced AI technology
          </p>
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