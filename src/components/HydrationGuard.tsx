"use client";
import { useEffect } from 'react';

export default function HydrationGuard() {
  useEffect(() => {
    // Mark body as hydrated to prevent extension-related hydration warnings
    if (typeof window !== 'undefined') {
      document.body.classList.add('hydrated');
      
      // Suppress hydration warnings for known browser extension attributes
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'attributes' && mutation.target === document.body) {
            const attrName = mutation.attributeName;
            if (attrName && attrName.startsWith('data-gr') || attrName?.startsWith('data-new-gr')) {
              // Silently ignore Grammarly extension attributes
              console.debug('Browser extension attribute detected:', attrName);
            }
          }
        });
      });
      
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-gr-ext-installed', 'data-new-gr-c-s-check-loaded', 'data-new-gr-c-s-loaded']
      });

      return () => observer.disconnect();
    }
  }, []);

  return null;
}
