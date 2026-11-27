import { useState, useEffect } from 'react';

/**
 * useViewport Hook
 * Delivers dynamic responsive states across:
 * - mobile: < 768px
 * - tablet: 768px - 1023px
 * - laptop: 1024px - 1279px
 * - desktop: >= 1280px
 */
export function useViewport() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  useEffect(() => {
    let timeoutId = null;

    const handleResize = () => {
      // Debounce window resize
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setWindowSize({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      }, 100);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  const width = windowSize.width;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isLaptop = width >= 1024 && width < 1280;
  const isDesktop = width >= 1280;
  const isLargeScreen = width >= 1024;

  return {
    width,
    height: windowSize.height,
    isMobile,
    isTablet,
    isLaptop,
    isDesktop,
    isLargeScreen,
  };
}
