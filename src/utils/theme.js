// Appearance: a color theme (accent) plus a light/dark mode.
//
// Each signed-in person keeps their own choice on their account; it is also
// mirrored to localStorage so the inline script in index.html can apply it
// before React loads (no flash of the wrong colors) and so the public pages
// keep the last look used in this browser.
//
// See styles/themes.css for the palettes behind each accent.

const MODE_KEY = 'companyhub:theme';
const ACCENT_KEY = 'companyhub:accent';

export const ACCENTS = [
  { key: 'indigo', label: 'Indigo', swatch: '#5b5fc7' },
  { key: 'teal', label: 'Teal', swatch: '#03787c' },
  { key: 'forest', label: 'Forest', swatch: '#107c10' },
  { key: 'berry', label: 'Berry', swatch: '#b4009e' },
  { key: 'sunset', label: 'Sunset', swatch: '#b04500' },
  { key: 'graphite', label: 'Graphite', swatch: '#3b4a5a' },
];

export const MODES = [
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
  { key: 'system', label: 'Match my device' },
];

export const DEFAULT_APPEARANCE = { mode: 'system', accent: 'indigo' };

const ACCENT_KEYS = ACCENTS.map((a) => a.key);
const MODE_KEYS = MODES.map((m) => m.key);

/** Fill in anything missing or unrecognized with the defaults. */
export function normalizeAppearance(appearance) {
  const mode = MODE_KEYS.includes(appearance?.mode) ? appearance.mode : DEFAULT_APPEARANCE.mode;
  const accent = ACCENT_KEYS.includes(appearance?.accent) ? appearance.accent : DEFAULT_APPEARANCE.accent;
  return { mode, accent };
}

export function getSystemMode() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** 'system' resolved to what the device is actually showing. */
export function resolveMode(mode) {
  return mode === 'system' ? getSystemMode() : mode;
}

/** The look last used in this browser (what signed-out pages show). */
export function readStoredAppearance() {
  try {
    return normalizeAppearance({
      mode: window.localStorage.getItem(MODE_KEY),
      accent: window.localStorage.getItem(ACCENT_KEY),
    });
  } catch {
    return DEFAULT_APPEARANCE;
  }
}

/** Paint the page with an appearance and remember it in this browser. */
export function applyAppearance(appearance) {
  const { mode, accent } = normalizeAppearance(appearance);
  const root = document.documentElement;
  // With no data-theme attribute the CSS falls back to the device's setting.
  if (mode === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', mode);
  if (accent === DEFAULT_APPEARANCE.accent) root.removeAttribute('data-accent');
  else root.setAttribute('data-accent', accent);

  try {
    window.localStorage.setItem(MODE_KEY, mode);
    window.localStorage.setItem(ACCENT_KEY, accent);
  } catch {
    /* ignore */
  }
}
