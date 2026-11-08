import { useEffect } from 'react';
import { motionAllowed } from '../utils/motion.js';

/**
 * Fades in every `.reveal` element inside `containerRef` as it scrolls into
 * view, by adding `.is-visible` (the styles are in styles/motion.css).
 * Without motion, or without IntersectionObserver, everything shows at once.
 */
export function useRevealOnScroll(containerRef) {
  useEffect(() => {
    const elements = containerRef.current?.querySelectorAll('.reveal') || [];
    if (!motionAllowed() || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [containerRef]);
}
