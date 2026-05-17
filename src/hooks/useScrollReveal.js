import { useEffect, useRef } from 'react';

/**
 * useScrollReveal — Uses Intersection Observer to add reveal animation
 */
export function useScrollReveal(options = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: options.threshold || 0.1, rootMargin: options.rootMargin || '0px' }
    );

    // Observe all children with .reveal class, or the element itself
    const revealElements = el.querySelectorAll('.reveal');
    if (revealElements.length > 0) {
      revealElements.forEach(child => observer.observe(child));
    } else {
      el.classList.add('reveal');
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [options.threshold, options.rootMargin]);

  return ref;
}
