import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { resolveMode } from '../../utils/theme.js';

/** One-click light/dark switch. Saved to the signed-in person's account (or this browser when signed out). */
export default function ThemeToggle({ className = '' }) {
  const { appearance, setAppearance } = useApp();
  const isDark = resolveMode(appearance.mode) === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      className={`icon-btn ghost theme-toggle ${className}`}
      onClick={() => setAppearance({ mode: isDark ? 'light' : 'dark' })}
      aria-label={label}
      title={label}
    >
      {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
    </button>
  );
}
