// Appearance: everything a person can change about how Commons looks.
//
//   mode      light / dark / match the device
//   accent    one of the color themes (styles/themes.css)
//   surface   solid panels, or "crystal glass" frosted panels (styles/appearance.css)
//   radius    how rounded corners are
//   density   comfortable or compact spacing
//   textSize  base text size
//   motion    animations on, or reduced (styles/motion.css)
//
// Appearance is personal. Each signed-in person's choice is saved on their
// own account, and someone who never chose one sees the defaults, never the
// look of whoever used this browser before them. The signed-out pages (home,
// log in, sign up) have a separate "guest" look, saved in this browser only.
// The inline script in index.html applies the right one before React loads,
// so the page never flashes the wrong look.

// The guest look (signed-out pages only).
const APPEARANCE_KEY = 'companyhub:appearance';
// Written by earlier versions; still read so nobody's choice is lost.
const LEGACY_MODE_KEY = 'companyhub:theme';
const LEGACY_ACCENT_KEY = 'companyhub:accent';

export const ACCENTS = [
  { key: 'teal', label: 'Teal', swatch: '#0f766e' },
  { key: 'indigo', label: 'Indigo', swatch: '#4f52c4' },
  { key: 'forest', label: 'Forest', swatch: '#2f7a1f' },
  { key: 'berry', label: 'Berry', swatch: '#a3247f' },
  { key: 'sunset', label: 'Sunset', swatch: '#b14a12' },
  { key: 'graphite', label: 'Graphite', swatch: '#3d4b59' },
];

export const MODES = [
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
  { key: 'system', label: 'Match my device' },
];

export const SURFACES = [
  { key: 'solid', label: 'Solid', hint: 'Clean, opaque panels' },
  { key: 'glass', label: 'Crystal glass', hint: 'Frosted, see-through panels over soft color' },
];

export const RADII = [
  { key: 'sharp', label: 'Sharp' },
  { key: 'rounded', label: 'Rounded' },
  { key: 'round', label: 'Extra round' },
];

export const DENSITIES = [
  { key: 'comfortable', label: 'Comfortable' },
  { key: 'compact', label: 'Compact' },
];

export const TEXT_SIZES = [
  { key: 'small', label: 'Small' },
  { key: 'default', label: 'Default' },
  { key: 'large', label: 'Large' },
  { key: 'xlarge', label: 'Extra large' },
];

export const MOTIONS = [
  { key: 'full', label: 'On' },
  { key: 'reduced', label: 'Reduced' },
];

export const DEFAULT_APPEARANCE = {
  mode: 'system',
  accent: 'teal',
  surface: 'solid',
  radius: 'rounded',
  density: 'comfortable',
  textSize: 'default',
  motion: 'full',
};

// field -> [allowed values, the data-* attribute it sets on <html>]
const FIELDS = {
  mode: [MODES, 'data-theme'],
  accent: [ACCENTS, 'data-accent'],
  surface: [SURFACES, 'data-surface'],
  radius: [RADII, 'data-radius'],
  density: [DENSITIES, 'data-density'],
  textSize: [TEXT_SIZES, 'data-text-size'],
  motion: [MOTIONS, 'data-motion'],
};

/** Fill in anything missing or unrecognized with the defaults. */
export function normalizeAppearance(appearance) {
  const result = {};
  for (const [field, [options]] of Object.entries(FIELDS)) {
    const value = appearance?.[field];
    result[field] = options.some((o) => o.key === value) ? value : DEFAULT_APPEARANCE[field];
  }
  return result;
}

export function sameAppearance(a, b) {
  return Object.keys(FIELDS).every((field) => a[field] === b[field]);
}

function getSystemMode() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** 'system' resolved to what the device is actually showing. */
export function resolveMode(mode) {
  return mode === 'system' ? getSystemMode() : mode;
}

/** The guest look: what signed-out pages show in this browser. */
export function readStoredAppearance() {
  try {
    const saved = window.localStorage.getItem(APPEARANCE_KEY);
    if (saved) return normalizeAppearance(JSON.parse(saved));
    return normalizeAppearance({
      mode: window.localStorage.getItem(LEGACY_MODE_KEY),
      accent: window.localStorage.getItem(LEGACY_ACCENT_KEY),
    });
  } catch {
    return DEFAULT_APPEARANCE;
  }
}

/** Paint the page with an appearance (sets the data-* attributes on <html>). */
export function applyAppearance(appearance) {
  const normalized = normalizeAppearance(appearance);
  const root = document.documentElement;
  for (const [field, [, attribute]] of Object.entries(FIELDS)) {
    const value = normalized[field];
    // Defaults need no attribute. For mode, no data-theme means "follow the device".
    if (value === DEFAULT_APPEARANCE[field]) root.removeAttribute(attribute);
    else root.setAttribute(attribute, value);
  }
}

/** Remember the guest look (signed-out pages) in this browser. */
export function saveGuestAppearance(appearance) {
  const normalized = normalizeAppearance(appearance);
  try {
    window.localStorage.setItem(APPEARANCE_KEY, JSON.stringify(normalized));
    window.localStorage.removeItem(LEGACY_MODE_KEY);
    window.localStorage.removeItem(LEGACY_ACCENT_KEY);
  } catch {
    /* ignore */
  }
}
