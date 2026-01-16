import { useCallback, useEffect, useRef, useState } from 'react';

interface UseScrollAnimationOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

/**
 * Scroll-reveal helper.
 *
 * Important: some environments fail to fire IntersectionObserver/scroll events reliably.
 * To prevent sections from staying hidden forever, we also do a short-lived polling loop.
 */
export const useScrollAnimation = (options: UseScrollAnimationOptions = {}) => {
  const { threshold = 0.1, rootMargin = '0px', triggerOnce = true } = options;

  const [node, setNode] = useState<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const isVisibleRef = useRef(false);

  const ref = useCallback((el: HTMLElement | null) => {
    setNode(el);
  }, []);

  useEffect(() => {
    if (!node) return;

    let observer: IntersectionObserver | null = null;
    let stopped = false;

    const stop = () => {
      if (stopped) return;
      stopped = true;
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll as any);
      window.removeEventListener('resize', onScroll as any);
    };

    const computeIsInView = () => {
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const vw = window.innerWidth || document.documentElement.clientWidth;

      // Basic viewport overlap check. IntersectionObserver handles threshold accurately,
      // but this covers fallback/polling.
      return rect.bottom > 0 && rect.right > 0 && rect.top < vh && rect.left < vw;
    };

    const update = () => {
      const inView = computeIsInView();

      if (inView) {
        isVisibleRef.current = true;
        setIsVisible(true);
        if (triggerOnce) stop();
      } else if (!triggerOnce) {
        isVisibleRef.current = false;
        setIsVisible(false);
      }
    };

    const onScroll = () => {
      requestAnimationFrame(update);
    };

    // Fallback events
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // First pass (prevents "hidden forever" on mount)
    update();

    // Primary mechanism: IntersectionObserver
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            isVisibleRef.current = true;
            setIsVisible(true);
            if (triggerOnce) stop();
          } else if (!triggerOnce) {
            isVisibleRef.current = false;
            setIsVisible(false);
          }
        },
        { threshold, rootMargin }
      );

      observer.observe(node);
    }

    // Safety hatch: short-lived polling to catch environments where neither IO nor
    // scroll events fire (or layout shifts happen after mount).
    const startedAt = Date.now();
    const poll = window.setInterval(() => {
      if (stopped) return;
      update();
      if (triggerOnce && isVisibleRef.current) {
        window.clearInterval(poll);
        return;
      }
      if (Date.now() - startedAt > 4000) {
        window.clearInterval(poll);
      }
    }, 200);

    return () => {
      window.clearInterval(poll);
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll as any);
      window.removeEventListener('resize', onScroll as any);
    };
  }, [node, threshold, rootMargin, triggerOnce]);

  return { ref, isVisible };
};

