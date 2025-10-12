'use client';

import React from "react";
import { cn } from "@/lib/utils";
import createGlobe from "cobe";
import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { IconBrandYoutubeFilled, IconBrain, IconWand, IconGlobe, IconRocket } from "@tabler/icons-react";

export function FeaturesSection() {
  const features = [
    {
      title: "AI-Powered Prompt Generation",
      description:
        "Generate professional, context-aware prompts using advanced AI technology (RAG and Agents) that understands your specific needs and requirements.",
      skeleton: <SkeletonOne />,
      className:
        "col-span-1 md:col-span-2 lg:col-span-4 border-b border-r-0 md:border-r dark:border-neutral-800",
    },
    {
      title: "Multi-Language Support",
      description:
        "Create prompts in multiple languages with our intelligent translation and localization features.",
      skeleton: <SkeletonTwo />,
      className: "col-span-1 md:col-span-1 lg:col-span-2 border-b md:border-b-0",
    },
    {
      title: "Watch Our Demo",
      description:
        "See Promptly in action with our comprehensive video tutorials and live demonstrations.",
      skeleton: <SkeletonThree />,
      className:
        "col-span-1 md:col-span-2 lg:col-span-3 border-b lg:border-r dark:border-neutral-800",
    },
    {
      title: "Accessibility around the world",
      description:
        "Use Promptly in any device, from anywhere in the World.",
      skeleton: <SkeletonFour />,
      className: "col-span-1 md:col-span-1 lg:col-span-3 border-b-0",
    },
  ];
  return (
    <div className="relative z-20 py-8 lg:py-32 max-w-7xl mx-auto">
      <div className="px-4 sm:px-6 lg:px-8">
        <h4 className="text-xl sm:text-2xl lg:text-4xl lg:leading-tight max-w-5xl mx-auto text-center tracking-tight font-medium text-white">
          Packed with powerful features
        </h4>

        <p className="text-xs sm:text-sm lg:text-sm max-w-2xl my-3 mx-auto text-neutral-400 text-center font-normal">
          From AI-powered prompt generation to multi-language support, Promptly has everything you need to create professional prompts effortlessly.
        </p>
      </div>

      <div className="relative px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 mt-8 sm:mt-10 xl:border rounded-md dark:border-neutral-800">
          {features.map((feature) => (
            <FeatureCard key={feature.title} className={feature.className}>
              <FeatureTitle>{feature.title}</FeatureTitle>
              <FeatureDescription>{feature.description}</FeatureDescription>
              <div className="h-full w-full">{feature.skeleton}</div>
            </FeatureCard>
          ))}
        </div>
      </div>
    </div>
  );
}

const FeatureCard = ({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn(`p-4 sm:p-6 relative overflow-hidden min-h-[200px] sm:min-h-[250px]`, className)}>
      {children}
    </div>
  );
};

const FeatureTitle = ({ children }: { children?: React.ReactNode }) => {
  return (
    <h3 className="text-base sm:text-lg md:text-xl lg:text-xl font-semibold tracking-tight text-white mb-2 sm:mb-3 leading-tight">
      {children}
    </h3>
  );
};

const FeatureDescription = ({ children }: { children?: React.ReactNode }) => {
  return (
    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed mb-4 sm:mb-6">
      {children}
    </p>
  );
};

export const SkeletonOne = () => {
  return (
    <div className="relative flex py-4 sm:py-6 px-2 gap-4 sm:gap-8 h-full">
      <div className="w-full p-4 sm:p-5 mx-auto bg-gradient-to-br from-cyan-500/10 to-blue-500/10 backdrop-blur-sm shadow-2xl group h-full rounded-lg border border-cyan-400/20">
        <div className="flex flex-1 w-full h-full flex-col space-y-2">
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <IconBrain className="h-12 w-12 sm:h-16 sm:w-16 text-cyan-400 mx-auto mb-2 sm:mb-3" />
              <div className="text-xs sm:text-sm text-cyan-300 font-medium">AI-Powered</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SkeletonThree = () => {
  return (
    <a
      href="https://www.youtube.com/watch?v=RPa3_AD1_Vs"
      target="__blank"
      className="relative flex gap-4 sm:gap-10 h-full group/image"
    >
      <div className="w-full mx-auto bg-transparent dark:bg-transparent group h-full">
        <div className="flex flex-1 w-full h-full flex-col space-y-2 relative">
          <IconBrandYoutubeFilled className="h-12 w-12 sm:h-16 sm:w-16 absolute z-10 inset-0 text-red-500 m-auto" />
          <div className="h-full w-full aspect-square bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-sm blur-none group-hover/image:blur-md transition-all duration-200 flex items-center justify-center">
            <IconWand className="h-8 w-8 sm:h-12 sm:w-12 text-cyan-400" />
          </div>
        </div>
      </div>
    </a>
  );
};

export const SkeletonTwo = () => {
  const languages = [
    { code: "EN", name: "English", flag: "https://flagcdn.com/40x30/us.png" },
    { code: "DE", name: "Deutsch", flag: "https://flagcdn.com/40x30/de.png" },
    { code: "FR", name: "Français", flag: "https://flagcdn.com/40x30/fr.png" },
    { code: "ES", name: "Español", flag: "https://flagcdn.com/40x30/es.png" },
    { code: "AR", name: "العربية", flag: "https://flagcdn.com/40x30/sa.png" },
    { code: "ZH", name: "中文", flag: "https://flagcdn.com/40x30/cn.png" },
    { code: "JA", name: "日本語", flag: "https://flagcdn.com/40x30/jp.png" },
    { code: "KO", name: "한국어", flag: "https://flagcdn.com/40x30/kr.png" },
    { code: "IT", name: "Italiano", flag: "https://flagcdn.com/40x30/it.png" },
    { code: "PT", name: "Português", flag: "https://flagcdn.com/40x30/pt.png" },
  ];

  // Duplicate the array multiple times to create seamless infinite scroll
  const duplicatedLanguages = [...languages, ...languages, ...languages];

  return (
    <div className="relative flex flex-col items-center justify-center h-full overflow-visible">
      {/* Infinite scrolling flags - full width */}
      <div className="relative w-full overflow-hidden py-6">
        <motion.div
          className="flex gap-4 whitespace-nowrap"
          animate={{
            x: [0, -140 * languages.length],
          }}
          transition={{
            x: {
              repeat: Infinity,
              repeatType: "loop",
              duration: 30,
              ease: "linear",
            },
          }}
        >
          {duplicatedLanguages.map((lang, idx) => (
            <motion.div
              key={`${lang.code}-${idx}`}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 shadow-lg hover:bg-white/20 transition-all duration-300 cursor-pointer flex-shrink-0"
              whileHover={{
                scale: 1.05,
                y: -2,
              }}
            >
              <img
                src={lang.flag}
                alt={`${lang.name} flag`}
                className="rounded-lg w-10 h-6 object-cover shadow-sm"
                onError={(e) => {
                  // Fallback to emoji if image fails to load
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    const emoji = parent.querySelector('.flag-emoji') as HTMLElement;
                    if (emoji) emoji.style.display = 'block';
                  }
                }}
              />
              <div 
                className="flag-emoji hidden text-lg"
                style={{ display: 'none' }}
              >
                {lang.code === 'EN' && '🇺🇸'}
                {lang.code === 'DE' && '🇩🇪'}
                {lang.code === 'FR' && '🇫🇷'}
                {lang.code === 'ES' && '🇪🇸'}
                {lang.code === 'AR' && '🇸🇦'}
                {lang.code === 'ZH' && '🇨🇳'}
                {lang.code === 'JA' && '🇯🇵'}
                {lang.code === 'KO' && '🇰🇷'}
                {lang.code === 'IT' && '🇮🇹'}
                {lang.code === 'PT' && '🇵🇹'}
              </div>
              <span className="font-bold text-white text-sm">{lang.code}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
      
        <div className="text-center mt-3">
          <div className="text-xl font-bold text-cyan-400 mb-1">10+ Languages</div>
          <div className="text-xs text-neutral-400">Supported Worldwide</div>
        </div>
    </div>
  );
};

export const SkeletonFour = () => {
  return (
    <div className="h-32 sm:h-40 md:h-48 flex flex-col items-center relative bg-transparent dark:bg-transparent mt-4 sm:mt-6 md:mt-8">
      <Globe className="absolute -right-4 sm:-right-6 md:-right-8 -bottom-32 sm:-bottom-48 md:-bottom-58" />
    </div>
  );
};

export const Globe = ({ className }: { className?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let phi = 0;

    if (!canvasRef.current) return;

    // Mobile-optimized settings
    const isMobile = window.innerWidth < 768;
    const size = isMobile ? 200 : 480;
    const dpr = isMobile ? 1 : 2;

    const globe = createGlobe(canvasRef.current, {
      devicePixelRatio: dpr,
      width: size * dpr,
      height: size * dpr,
      phi: 0,
      theta: 0,
      dark: 1,
      diffuse: 1.2,
      mapSamples: isMobile ? 8000 : 16000,
      mapBrightness: 6,
      baseColor: [0.3, 0.3, 0.3],
      markerColor: [0.1, 0.8, 1],
      glowColor: [1, 1, 1],
      markers: [
        // longitude latitude
        { location: [37.7595, -122.4367], size: 0.03 },
        { location: [40.7128, -74.006], size: 0.1 },
      ],
      onRender: (state) => {
        // Called on every animation frame.
        // `state` will be an empty object, return updated params.
        state.phi = phi;
        phi += 0.01;
      },
    });

    return () => {
      globe.destroy();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ 
        width: window.innerWidth < 768 ? 200 : 480, 
        height: window.innerWidth < 768 ? 200 : 480, 
        maxWidth: "100%", 
        aspectRatio: 1 
      }}
      className={className}
    />
  );
};
