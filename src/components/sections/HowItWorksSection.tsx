'use client';

import { useEffect, useRef, useState } from 'react';

interface HowItWorksSectionProps {
  visibleElements: Set<string>;
}

interface TutorialStep {
  id: number;
  title: string;
  description: string;
  instructions: string[];
  visualType: 'screenshot' | 'video' | 'demo';
  visualContent: string;
  color: string;
  icon: string;
}

export default function HowItWorksSection({ visibleElements }: HowItWorksSectionProps) {
  const [activeStep, setActiveStep] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const stepContainerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const tutorialSteps: TutorialStep[] = [
    {
      id: 1,
      title: 'Start Your Prompt Journey',
      description: 'Begin by describing what you want to achieve with AI',
      instructions: [
        'Open Promptly and click "Get Started"',
        'Type your idea in simple, natural language',
        'Be specific about your goals and context',
        'Our AI understands intent, not just keywords'
      ],
      visualType: 'video',
      visualContent: '/Step_1.mp4',
      color: 'cyan',
      icon: '💡'
    },
    {
      id: 2,
      title: 'Customize Your Settings',
      description: 'Fine-tune your prompt with advanced options',
      instructions: [
        'Choose your preferred AI model (GPT-4, Claude, etc.)',
        'Select tone: Professional, Creative, or Casual',
        'Pick a role: Expert, Teacher, or Collaborator',
        'Set your preferred output format and style'
      ],
      visualType: 'video',
      visualContent: '/Step_2.mp4',
      color: 'purple',
      icon: '⚙️'
    },
    {
      id: 3,
      title: 'Generate & Use Your Prompts',
      description: 'Get professional prompts ready for any AI platform',
      instructions: [
        'Click "Send" to create your optimized prompt',
        'Copy the generated prompt to your clipboard',
        'Paste it into ChatGPT, Claude, or any AI tool',
        'Get better results with our professionally crafted prompts'
      ],
      visualType: 'video',
      visualContent: '/Step_3.mp4',
      color: 'green',
      icon: '🚀'
    }
  ];

  // Autoplay/pause videos when their step container enters/leaves the viewport
  useEffect(() => {
    if (!stepContainerRefs.current.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const indexAttr = (entry.target as HTMLElement).getAttribute('data-step-index');
          const index = indexAttr ? parseInt(indexAttr, 10) : -1;
          const video = videoRefs.current[index];
          if (!video) return;

          if (entry.isIntersecting) {
            // Ensure smooth, muted inline playback
            video.muted = true;
            const playPromise = video.play();
            if (playPromise && typeof playPromise.then === 'function') {
              playPromise.catch(() => {
                // Ignore autoplay rejections (mobile/permissions)
              });
            }
          } else {
            video.pause();
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -30% 0px',
        threshold: 0.35,
      }
    );

    stepContainerRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const getStepColor = (color: string) => {
    switch (color) {
      case 'cyan':
        return {
          bg: 'bg-cyan-500/20',
          border: 'border-cyan-500',
          text: 'text-cyan-400',
          gradient: 'from-cyan-400 to-cyan-600'
        };
      case 'purple':
        return {
          bg: 'bg-purple-500/20',
          border: 'border-purple-500',
          text: 'text-purple-400',
          gradient: 'from-purple-400 to-purple-600'
        };
      case 'green':
        return {
          bg: 'bg-green-500/20',
          border: 'border-green-500',
          text: 'text-green-400',
          gradient: 'from-green-400 to-green-600'
        };
      default:
        return {
          bg: 'bg-cyan-500/20',
          border: 'border-cyan-500',
          text: 'text-cyan-400',
          gradient: 'from-cyan-400 to-cyan-600'
        };
    }
  };

  return (
    <section id="how-it-works" className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-black relative z-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-12 lg:mb-16">
          <div className="inline-block mb-3 sm:mb-5">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-600 text-transparent bg-clip-text text-xs sm:text-sm font-semibold tracking-wider uppercase">
              📚 Tutorial Guide
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-bold mb-3 sm:mb-5 text-white lg:bg-gradient-to-r lg:from-cyan-400 lg:via-blue-500 lg:to-purple-600 lg:bg-clip-text lg:text-transparent leading-tight">
            How to Use Promptly
          </h2>
          <p className="text-sm sm:text-base lg:text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Follow our step-by-step tutorial to master AI prompt generation
          </p>
        </div>
        
        {/* Tutorial Steps */}
        <div className="space-y-12 sm:space-y-16 lg:space-y-20">
          {tutorialSteps.map((step, index) => {
            const colors = getStepColor(step.color);
            const isEven = index % 2 === 0;
            
            return (
              <div
                key={step.id}
                className="relative"
                ref={(el) => {
                  stepContainerRefs.current[index] = el;
                }}
                data-step-index={index}
              >
                {/* Step Number Badge */}
                <div className="flex items-center justify-center mb-6 sm:mb-10">
                  <div className={`relative w-12 h-12 sm:w-16 sm:h-16 ${colors.bg} rounded-full flex items-center justify-center ${colors.border} border-2 group hover:scale-110 transition-transform duration-300`}>
                    <span className={`${colors.text} text-lg sm:text-2xl font-bold`}>{step.icon}</span>
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-cyan-400 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">{step.id}</span>
                    </div>
                  </div>
                </div>

                {/* Content Grid */}
                <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-10 lg:gap-12 items-center ${
                  isEven ? 'lg:grid-flow-col' : 'lg:grid-flow-col-dense'
                }`}>
                  {/* Instructions */}
                  <div className={`space-y-5 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}>
                    <div>
                      <h3 className="text-lg sm:text-xl lg:text-3xl font-bold text-white mb-3 leading-tight">
                  {step.title}
                </h3>
                      <p className="text-xs sm:text-sm lg:text-lg text-gray-300 leading-relaxed">
                  {step.description}
                </p>
                    </div>

                    {/* Step Instructions */}
                    <div className="space-y-3">
                      {step.instructions.map((instruction, instructionIndex) => (
                        <div key={instructionIndex} className="flex items-start space-x-3 group">
                          <div className={`w-5 h-5 ${colors.bg} ${colors.border} border rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 lg:group-hover:scale-110 transition-transform duration-200`}>
                            <span className={`${colors.text} text-xs font-bold`}>
                              {instructionIndex + 1}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm lg:text-sm text-gray-300 lg:group-hover:text-white transition-colors duration-200 leading-relaxed">
                            {instruction}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Action Button */}
                    <div className="pt-3">
                      <button 
                        onClick={() => setActiveStep(index)}
                        className={`inline-flex items-center px-3 py-1.5 sm:px-4 sm:py-2 lg:px-5 lg:py-2.5 bg-gradient-to-r ${colors.gradient} text-white font-semibold rounded-lg hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl text-xs sm:text-sm lg:text-sm`}
                      >
                        <span className="mr-2">Try This Step</span>
                        <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Visual Content */}
                  <div className={`${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                    <div className="relative w-full">
                      {/* Minimalistic Visual Container */}
                      <div className="relative bg-gray-900/30 border border-gray-800/50 rounded-xl p-5 sm:p-6 overflow-hidden w-full">
                        {/* Clean Visual Placeholder */}
                        <div className="aspect-video bg-gray-900/50 rounded-lg flex items-center justify-center relative w-full overflow-hidden">
                          {step.visualType === 'screenshot' ? (
                            <div className="text-center">
                              <div className={`w-10 h-10 mx-auto mb-2 ${colors.bg} ${colors.border} border rounded-lg flex items-center justify-center`}>
                                <span className={`${colors.text} text-sm`}>{step.icon}</span>
                              </div>
                              <p className="text-gray-500 text-xs">Step {step.id}</p>
                            </div>
                          ) : step.visualType === 'video' ? (
                            <video
                              ref={(el) => {
                                videoRefs.current[index] = el;
                              }}
                              src={step.visualContent}
                              loop
                              muted
                              playsInline
                              preload="metadata"
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <div className="text-center">
                              <div className={`w-10 h-10 mx-auto mb-2 ${colors.bg} ${colors.border} border rounded-lg flex items-center justify-center`}>
                                <span className={`${colors.text} text-lg`}>🚀</span>
                              </div>
                              <p className="text-gray-500 text-xs">Step {step.id}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Connector Line */}
                {index < tutorialSteps.length - 1 && (
                  <div className="flex justify-center mt-10 sm:mt-12 lg:mt-16">
                    <div className="w-px h-10 sm:h-12 bg-gradient-to-b from-cyan-400 via-purple-500 to-green-400"></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}