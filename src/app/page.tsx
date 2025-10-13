'use client';

import { useState, useEffect, Suspense } from 'react';
import { initScrollAnimations, initParallaxEffect, initSmoothScroll, initTypingAnimation, initCounterAnimation, initFloatingParticles } from '@/lib/animations.js';
import { SectionSkeleton } from '@/components/sections';
import { LoaderThreeDemo } from '@/components/LoaderThreeDemo';

import ScrollFloat from '@/components/ScrollFloat';
import ScrollReveal from '@/components/ScrollReveal';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { SpotlightPreview } from '@/components/SpotlightPreview';
import '@/components/GlassSurface.css';

// Lazy load components for better performance
import dynamic from 'next/dynamic';

const HeroSection = dynamic(() => import('@/components/sections/HeroSection'), {
  loading: () => <SectionSkeleton />,
  ssr: true
});

const HowItWorksSection = dynamic(() => import('@/components/sections/HowItWorksSection'), {
  loading: () => <SectionSkeleton />,
  ssr: false
});

const CTASection = dynamic(() => import('@/components/sections/CTASection'), {
  loading: () => <SectionSkeleton />,
  ssr: false
});



const FeaturesSection = dynamic(() => import('@/components/sections/FeaturesSection').then(mod => ({ default: mod.FeaturesSection })), {
  loading: () => <SectionSkeleton />,
  ssr: false
});

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [visibleElements, setVisibleElements] = useState<Set<string>>(new Set());
  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsClient(true);
    
    // Check if mobile device
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    // Hide loading screen after 3 seconds
    const loadingTimer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);
    
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    // Intersection Observer for animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleElements(prev => new Set([...prev, entry.target.id]));
          }
        });
      },
      { threshold: 0.1 }
    );

    // Observe elements with a delay to ensure they're rendered
    const observeElements = () => {
      const elementsToObserve = document.querySelectorAll('[data-animate]');
      elementsToObserve.forEach(el => observer.observe(el));
    };

    // Delay observation to ensure components are mounted
    const timeoutId = setTimeout(observeElements, 100);

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    
    // Initialize animations after loading timer
    const animationTimer = setTimeout(() => {
      if (isClient) {
        initScrollAnimations();
        initParallaxEffect();
        initSmoothScroll();
        initTypingAnimation();
        initCounterAnimation();
        initFloatingParticles();
      }
    }, 3100);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', checkMobile);
      observer.disconnect();
      clearTimeout(timeoutId);
      clearTimeout(loadingTimer);
      clearTimeout(animationTimer);
    };
  }, []);

  // Show loading screen
  if (isLoading) {
    return <LoaderThreeDemo />;
  }

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden relative" style={{backgroundColor: '#000000'}}>
      <Navigation currentPage="home" />

      {/* Hero Section */}
      <Suspense fallback={<SectionSkeleton />}>
        <HeroSection mousePosition={mousePosition} />
      </Suspense>

      {/* Faded Border Transition */}
      <div className="hero-fade-border"></div>

      {/* Content Sections */}
      <div>
        {/* How It Works Section */}
        {isMobile ? (
          <div className="mobile-force-visible mobile-section">
            <Suspense fallback={<SectionSkeleton />}>
              <HowItWorksSection visibleElements={visibleElements} />
            </Suspense>
          </div>
        ) : (
          <ScrollReveal delay={0.2} y={60}>
            <Suspense fallback={<SectionSkeleton />}>
              <HowItWorksSection visibleElements={visibleElements} />
            </Suspense>
          </ScrollReveal>
        )}

        {/* Features Section */}
        {isMobile ? (
          <div className="mobile-force-visible mobile-section">
            <Suspense fallback={<SectionSkeleton />}>
              <FeaturesSection />
            </Suspense>
          </div>
        ) : (
          <ScrollReveal delay={0.5} y={120}>
            <Suspense fallback={<SectionSkeleton />}>
              <FeaturesSection />
            </Suspense>
          </ScrollReveal>
        )}

        {/* Spotlight Effect Section */}
        {isMobile ? (
          <div className="mobile-force-visible mobile-section relative" style={{backgroundColor: '#000000'}}>
            <SpotlightPreview />
          </div>
        ) : (
          <ScrollReveal delay={0.6} y={150}>
            <div className="relative" style={{backgroundColor: '#000000'}}>
              <SpotlightPreview />
            </div>
          </ScrollReveal>
        )}

        {/* CTA Section */}
        {isMobile ? (
          <div className="mobile-force-visible mobile-section">
            <Suspense fallback={<SectionSkeleton />}>
              <CTASection visibleElements={visibleElements} />
            </Suspense>
          </div>
        ) : (
          <ScrollReveal delay={0.7} y={80}>
            <Suspense fallback={<SectionSkeleton />}>
              <CTASection visibleElements={visibleElements} />
            </Suspense>
          </ScrollReveal>
        )}
      </div>

      <Footer />
    </div>
  );
}
