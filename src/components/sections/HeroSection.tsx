'use client';

import Link from 'next/link';
import { useRef } from 'react';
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

  return (
    <section ref={heroRef} className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 z-10">
      {/* WebGL Light Rays Background */}
      <div className="absolute inset-0 z-0">
        <LightRays
          raysOrigin="top-center"
          raysColor="#00ffff"
          raysSpeed={1.5}
          lightSpread={0.8}
          rayLength={1.2}
          followMouse={true}
          mouseInfluence={0}
          noiseAmount={0.1}
          distortion={0.05}
          className="custom-rays"
        />
      </div>
      
      <div className="absolute inset-0 bg-black/20 z-5"></div>
      <div className="relative z-20 text-center max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-4 tracking-tight">
            <span className="text-white">
              Promptly
            </span>
          </h1>
          <h2 className="text-lg sm:text-xl lg:text-2xl font-medium text-gray-200 mb-6 tracking-wide">
            AI-Powered Prompt Generation
          </h2>
          <p className="text-base text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Transform your ideas into professional prompts with advanced AI technology
          </p>
        </div>
        <div className="mt-8">
          {isLoaded && isSignedIn ? (
            <Link href="/chat" target="_blank">
              <StarBorder
                as="div"
                className="cursor-pointer"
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
                className="cursor-pointer"
                color="cyan"
                speed="5s"
              >
                Get Started
              </StarBorder>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}