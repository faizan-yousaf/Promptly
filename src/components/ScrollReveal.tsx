'use client';

import { useEffect, useRef, ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  opacity?: number;
  scale?: number;
  stagger?: number;
}

export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  duration = 1,
  y = 50,
  opacity = 0,
  scale = 1,
  stagger = 0.1
}: ScrollRevealProps) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // Check if mobile device
    const isMobile = window.innerWidth < 768;
    
    // Set initial state
    gsap.set(element, {
      y: isMobile ? y * 0.5 : y, // Reduce movement on mobile
      opacity: isMobile ? 0.3 : opacity, // Start with higher opacity on mobile
      scale: scale
    });

    // Create scroll trigger animation
    gsap.to(element, {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: isMobile ? duration * 0.8 : duration, // Faster animation on mobile
      delay: isMobile ? delay * 0.5 : delay, // Less delay on mobile
      ease: 'power2.out',
      scrollTrigger: {
        trigger: element,
        start: isMobile ? 'top 90%' : 'top 80%', // Earlier trigger on mobile
        end: 'bottom 20%',
        toggleActions: 'play none none reverse',
        // Force animation on mobile even if not fully visible
        onEnter: () => {
          if (isMobile) {
            gsap.set(element, { opacity: 1, y: 0, scale: 1 });
          }
        }
      }
    });

    // Cleanup
    return () => {
      ScrollTrigger.getAll().forEach(trigger => {
        if (trigger.trigger === element) {
          trigger.kill();
        }
      });
    };
  }, [delay, duration, y, opacity, scale]);

  return (
    <div ref={elementRef} className={className}>
      {children}
    </div>
  );
}