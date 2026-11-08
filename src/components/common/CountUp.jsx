import React, { useEffect, useRef, useState } from 'react';
import { motionAllowed } from '../../utils/motion.js';

const DURATION_MS = 700;
const easeOutCubic = (t) => 1 - (1 - t) ** 3;

/**
 * A number that counts up to its value (and re-counts when it changes).
 * Screen readers get the final number only; the moving digits are hidden from them.
 */
export default function CountUp({ value }) {
  const [shown, setShown] = useState(() => (motionAllowed() ? 0 : value));
  const shownRef = useRef(shown);

  useEffect(() => {
    if (!motionAllowed()) {
      shownRef.current = value;
      setShown(value);
      return undefined;
    }
    const from = shownRef.current;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      const next = Math.round(from + (value - from) * easeOutCubic(progress));
      shownRef.current = next;
      setShown(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // Browsers pause animation frames in background tabs; make sure the real number still shows.
    const settle = setTimeout(() => {
      shownRef.current = value;
      setShown(value);
    }, DURATION_MS + 150);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
    };
  }, [value]);

  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}
