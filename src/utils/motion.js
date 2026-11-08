// Shared check for the few animations driven by JavaScript (count-up numbers,
// scroll reveals). CSS animations are switched off in styles/motion.css; this
// mirrors the same two signals for code.

/** False when the device asks for less motion, or the person chose Animations: Reduced. */
export function motionAllowed() {
  if (typeof window === 'undefined') return false;
  if (document.documentElement.getAttribute('data-motion') === 'reduced') return false;
  return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
