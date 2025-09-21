'use client';

import { useState } from 'react';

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
      visualType: 'screenshot',
      visualContent: '/tutorial-step-1.png',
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
        'Enable Agentic AI for complex reasoning tasks'
      ],
      visualType: 'screenshot',
      visualContent: '/tutorial-step-2.png',
      color: 'purple',
      icon: '⚙️'
    },
    {
      id: 3,
      title: 'Generate & Use Your Prompts',
      description: 'Get professional prompts ready for any AI platform',
      instructions: [
        'Click "Generate Prompt" to create your optimized prompt',
        'Copy the generated prompt to your clipboard',
        'Paste it into ChatGPT, Claude, or any AI tool',
        'Get better results with our professionally crafted prompts'
      ],
      visualType: 'demo',
      visualContent: '/tutorial-step-3.gif',
      color: 'green',
      icon: '🚀'
    }
  ];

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
    <section id="how-it-works" className="py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-black relative z-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16 lg:mb-20">
          <div className="inline-block mb-4 sm:mb-6">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-600 text-transparent bg-clip-text text-xs sm:text-sm font-semibold tracking-wider uppercase">
              📚 Tutorial Guide
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-bold mb-4 sm:mb-6 text-white lg:bg-gradient-to-r lg:from-cyan-400 lg:via-blue-500 lg:to-purple-600 lg:bg-clip-text lg:text-transparent leading-tight">
            How to Use Promptly
          </h2>
          <p className="text-base sm:text-lg lg:text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Follow our step-by-step tutorial to master AI prompt generation
          </p>
        </div>
        
        {/* Tutorial Steps */}
        <div className="space-y-16 sm:space-y-20 lg:space-y-24">
          {tutorialSteps.map((step, index) => {
            const colors = getStepColor(step.color);
            const isEven = index % 2 === 0;
            
            return (
              <div key={step.id} className="relative">
                {/* Step Number Badge */}
                <div className="flex items-center justify-center mb-8 sm:mb-12">
                  <div className={`relative w-16 h-16 sm:w-20 sm:h-20 ${colors.bg} rounded-full flex items-center justify-center ${colors.border} border-2 group hover:scale-110 transition-transform duration-300`}>
                    <span className={`${colors.text} text-2xl sm:text-3xl font-bold`}>{step.icon}</span>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-cyan-400 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">{step.id}</span>
                    </div>
                  </div>
                </div>

                {/* Content Grid */}
                <div className={`grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center ${
                  isEven ? 'lg:grid-flow-col' : 'lg:grid-flow-col-dense'
                }`}>
                  {/* Instructions */}
                  <div className={`space-y-6 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}>
                    <div>
                      <h3 className="text-xl sm:text-2xl lg:text-4xl font-bold text-white mb-4 leading-tight">
                        {step.title}
                      </h3>
                      <p className="text-sm sm:text-base lg:text-xl text-gray-300 leading-relaxed">
                        {step.description}
                      </p>
                    </div>

                    {/* Step Instructions */}
                    <div className="space-y-4">
                      {step.instructions.map((instruction, instructionIndex) => (
                        <div key={instructionIndex} className="flex items-start space-x-3 group">
                          <div className={`w-6 h-6 ${colors.bg} ${colors.border} border rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 lg:group-hover:scale-110 transition-transform duration-200`}>
                            <span className={`${colors.text} text-xs font-bold`}>
                              {instructionIndex + 1}
                            </span>
                          </div>
                          <p className="text-sm sm:text-base lg:text-base text-gray-300 lg:group-hover:text-white transition-colors duration-200 leading-relaxed">
                            {instruction}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Action Button */}
                    <div className="pt-4">
                      <button 
                        onClick={() => setActiveStep(index)}
                        className={`inline-flex items-center px-4 py-2 sm:px-5 sm:py-2.5 lg:px-6 lg:py-3 bg-gradient-to-r ${colors.gradient} text-white font-semibold rounded-lg hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl text-sm sm:text-base lg:text-base`}
                      >
                        <span className="mr-2">Try This Step</span>
                        <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 lg:w-4 lg:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Visual Content */}
                  <div className={`${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                    <div className="relative group">
                      {/* Visual Container */}
                      <div className="relative bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4 sm:p-6 overflow-hidden">
                        {/* Visual Placeholder */}
                        <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl flex items-center justify-center relative overflow-hidden">
                          {step.visualType === 'screenshot' ? (
                            <div className="text-center">
                              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-cyan-400 to-purple-600 rounded-lg flex items-center justify-center">
                                <span className="text-2xl">{step.icon}</span>
                              </div>
                              <p className="text-gray-400 text-sm">Screenshot Preview</p>
                              <p className="text-gray-500 text-xs mt-1">Step {step.id} Interface</p>
                            </div>
                          ) : step.visualType === 'video' ? (
                            <div className="text-center">
                              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-400 to-pink-600 rounded-full flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M8 5v14l11-7z"/>
                                </svg>
                              </div>
                              <p className="text-gray-400 text-sm">Video Tutorial</p>
                              <p className="text-gray-500 text-xs mt-1">Watch Step {step.id}</p>
                            </div>
                          ) : (
                            <div className="text-center">
                              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-green-400 to-blue-600 rounded-lg flex items-center justify-center">
                                <span className="text-2xl">🚀</span>
                              </div>
                              <p className="text-gray-400 text-sm">Live Demo</p>
                              <p className="text-gray-500 text-xs mt-1">Interactive Step {step.id}</p>
                            </div>
                          )}
                        </div>

                        {/* Glow Effect */}
                        <div className={`absolute inset-0 bg-gradient-to-r ${colors.gradient} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300`}></div>
                      </div>

                      {/* Floating Elements */}
                      <div className="absolute -top-2 -right-2 w-4 h-4 bg-cyan-400 rounded-full animate-pulse"></div>
                      <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-purple-400 rounded-full animate-pulse delay-1000"></div>
                    </div>
                  </div>
                </div>

                {/* Connector Line */}
                {index < tutorialSteps.length - 1 && (
                  <div className="flex justify-center mt-12 sm:mt-16 lg:mt-20">
                    <div className="w-px h-12 sm:h-16 bg-gradient-to-b from-cyan-400 via-purple-500 to-green-400"></div>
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