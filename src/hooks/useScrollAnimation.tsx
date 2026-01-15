import { useEffect, useRef, useState } from 'react';

interface UseScrollAnimationOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

type RootMargin = { top: number; bottom: number };

const parseRootMargin = (rootMargin: string): RootMargin => {
  // Supports: "10px" | "10px 0px" | "10px 0px 20px" | "10px 0px 20px 0px"
  const parts = rootMargin
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((v) => (v.endsWith('px') ? Number(v.replace('px', '')) : 0))
    .map((n) => (Number.isFinite(n) ? n : 0));

  if (parts.length === 1) return { top: parts[0], bottom: parts[0] };
  if (parts.length === 2) return { top: parts[0], bottom: parts[0] };
  if (parts.length >= 3) return { top: parts[0], bottom: parts[2] };
  return { top: 0, bottom: 0 };
};

export const useScrollAnimation = (options: UseScrollAnimationOptions = {}) => {
  const { threshold = 0.1, rootMargin = '0px', triggerOnce = true } = options;

  // Use HTMLElement so this ref can be attached to <section>, <div>, etc.
  const ref = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const margin = parseRootMargin(rootMargin);

    const computeIsVisible = () => {
      const rect = element.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;

      // Consider element visible when it crosses a band inside the viewport.
      const band = Math.max(0, Math.min(1, threshold)) * vh;
      const viewTop = 0 - margin.top;
      const viewBottom = vh + margin.bottom;

      return rect.top < viewBottom - band && rect.bottom > viewTop + band;
    };

    let disconnected = false;
    let observer: IntersectionObserver | null = null;

    const disconnectAll = () => {
      if (disconnected) return;
      disconnected = true;
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll, { capture: false } as any);
      window.removeEventListener('resize', onScroll, { capture: false } as any);
    };

    const update = () => {
      const visibleNow = computeIsVisible();
      setIsVisible((prev) => (prev === visibleNow ? prev : visibleNow));

      if (visibleNow && triggerOnce) {
        disconnectAll();
      }
    };

    // Fallback: scroll/resize listeners (covers cases where IntersectionObserver is flaky/blocked)
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // Run once on mount (ensures we don't start hidden forever)
    update();

    // Primary mechanism: IntersectionObserver
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            setIsVisible(true);
            if (triggerOnce) disconnectAll();
          } else if (!triggerOnce) {
            setIsVisible(false);
          }
        },
        { threshold, rootMargin }
      );

      observer.observe(element);
    }

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [threshold, rootMargin, triggerOnce]);

  return { ref, isVisible };
};

