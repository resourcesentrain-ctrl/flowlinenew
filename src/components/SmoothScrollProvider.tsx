'use client';

import { useEffect } from 'react';

// Define types for window extensions
declare global {
  interface Window {
    smoothScrollTo: (target: string | Element, duration?: number) => void;
    SmoothScroll: {
      to: (element: string | Element) => void;
      toTop: () => void;
      toBottom: () => void;
    };
  }
}

export default function SmoothScrollProvider() {
  useEffect(() => {
    // Enhanced smooth scrolling with custom easing
    function smoothScrollTo(target: string | Element, duration = 1000) {
      const targetElement = typeof target === 'string' ? document.querySelector(target) : target;
      if (!targetElement) return;

      const targetPosition = (targetElement as HTMLElement).offsetTop;
      const startPosition = window.pageYOffset;
      const distance = targetPosition - startPosition;
      let startTime: number | null = null;

      function animation(currentTime: number) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const run = easeInOutCubic(timeElapsed, startPosition, distance, duration);
        window.scrollTo(0, run);
        if (timeElapsed < duration) requestAnimationFrame(animation);
      }

      // Custom easing function for ultra-smooth scrolling
      function easeInOutCubic(t: number, b: number, c: number, d: number) {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t * t + b;
        t -= 2;
        return c / 2 * (t * t * t + 2) + b;
      }

      requestAnimationFrame(animation);
    }

    // Enhanced smooth scroll for anchor links
    const handleClick = (e: Event) => {
      const target = e.target as HTMLElement;
      const link = target.closest('a[href^="#"]');
      if (link) {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        if (targetId) {
          smoothScrollTo(targetId, 1200);
        }
      }
    };

    document.addEventListener('click', handleClick);

    // Smooth scroll for programmatic navigation
    window.smoothScrollTo = smoothScrollTo;

    // Add smooth scrolling to all scrollable containers
    const scrollableElements = document.querySelectorAll('.scroll-smooth, [data-smooth-scroll]');
    scrollableElements.forEach(element => {
      (element as HTMLElement).style.scrollBehavior = 'smooth';
      (element as HTMLElement).style.setProperty('webkitOverflowScrolling', 'touch');
    });

    // Enhanced scroll performance
    let ticking = false;
    function updateScroll() {
      ticking = false;
    }

    function requestTick() {
      if (!ticking) {
        requestAnimationFrame(updateScroll);
        ticking = true;
      }
    }

    // Optimize scroll events
    window.addEventListener('scroll', requestTick, { passive: true });

    // Additional smooth scroll utilities
    window.SmoothScroll = {
      // Scroll to element with custom duration
      to: function(element: string | Element) {
        let el: Element | null = element as Element;
        if (typeof element === 'string') {
          el = document.querySelector(element);
        }
        if (el) {
          (el as HTMLElement).scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
          });
        }
      },

      // Scroll to top with smooth animation
      toTop: function() {
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      },

      // Scroll to bottom with smooth animation
      toBottom: function() {
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: 'smooth'
        });
      }
    };

    // Cleanup
    return () => {
      document.removeEventListener('click', handleClick);
      window.removeEventListener('scroll', requestTick);
    };
  }, []);

  return null;
} 