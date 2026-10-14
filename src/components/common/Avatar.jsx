import React from 'react';

// A fixed palette, so a given person always gets the same color.
const AVATAR_COLORS = ['#5b5fc7', '#c4314b', '#0e7a0b', '#986f0b', '#038387', '#8764b8', '#ca5010', '#4f6bed'];

function initialsOf(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function colorFor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

/** Initials-in-a-circle avatar. Decorative: the person's name is always shown as text nearby. */
export default function Avatar({ name, size }) {
  const sizeClass = size === 'large' ? ' is-large' : size === 'small' ? ' is-small' : '';
  return (
    <span className={`avatar${sizeClass}`} style={{ background: colorFor(name) }} aria-hidden="true">
      {initialsOf(name)}
    </span>
  );
}
