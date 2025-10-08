"use client";
import { useEffect, useState } from 'react';

interface ClientBodyWrapperProps {
  children: React.ReactNode;
  className?: string;
}

export default function ClientBodyWrapper({ children, className }: ClientBodyWrapperProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Suppress hydration warnings for known browser extension attributes
    const suppressHydrationWarning = () => {
      const body = document.body;
      if (body) {
        // Add a class to indicate client-side rendering is complete
        body.classList.add('hydrated');
      }
    };

    suppressHydrationWarning();
  }, []);

  // Return null during SSR to prevent hydration issues
  if (!mounted) {
    return <div className={className} suppressHydrationWarning>{children}</div>;
  }

  return <div className={className}>{children}</div>;
}
