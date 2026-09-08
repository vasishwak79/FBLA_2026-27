// Manual light/dark theme override, layered on top of the system preference.
// See src/styles/variables.css for how :root[data-theme] is consumed, and
// the inline script in index.html for the flash-of-wrong-theme fix on load.

const THEME_KEY = 'clubhub:theme';

export function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** The theme currently in effect: an explicit saved choice, or the system default. */
export function getStoredTheme() {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    /* ignore */
  }
  return getSystemTheme();
}

export function applyTheme(theme) {
  try {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore */
  }
}
