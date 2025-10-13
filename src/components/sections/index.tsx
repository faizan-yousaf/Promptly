import { lazy } from 'react';
import React from 'react';

// Lazy load heavy components
export const HeroSection = lazy(() => import('./HeroSection'));
export const HowItWorksSection = lazy(() => import('./HowItWorksSection'));
export const CTASection = lazy(() => import('./CTASection'));

// Loading component - using React.createElement to avoid JSX in .ts file
export const SectionSkeleton = () => (
  <div className="animate-pulse py-8 px-4">
    <div className="h-64 sm:h-96 bg-gray-800/50 rounded-lg mb-8 mx-auto max-w-7xl">
      <div className="p-6">
        <div className="h-6 bg-gray-700 rounded mb-4 w-3/4 mx-auto"></div>
        <div className="h-4 bg-gray-700 rounded mb-2 w-1/2 mx-auto"></div>
        <div className="h-4 bg-gray-700 rounded mb-4 w-2/3 mx-auto"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="h-32 bg-gray-700 rounded"></div>
          <div className="h-32 bg-gray-700 rounded"></div>
          <div className="h-32 bg-gray-700 rounded"></div>
        </div>
      </div>
    </div>
  </div>
);