import React from 'react';

/**
 * The Commons logo: a hub connected to three points, which are linked to
 * each other as well (a small network), on a deep brand tile. Drawn in SVG,
 * so there is no image file. Pass `withName` for the wordmark, and `subtitle`
 * for a second line under it (e.g. the company name).
 */
export default function BrandMark({ withName = true, subtitle }) {
  return (
    <span className="brand">
      <span className="brand-logo" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="22" height="22">
          <path
            d="M16 6.5 7.8 20.8h16.4Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            opacity="0.45"
          />
          <path
            d="M16 16V6.5M16 16l-8.2 4.8M16 16l8.2 4.8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.9"
          />
          <g fill="currentColor">
            <circle cx="16" cy="16" r="3.7" />
            <circle cx="16" cy="6.5" r="2.5" />
            <circle cx="7.8" cy="20.8" r="2.5" />
            <circle cx="24.2" cy="20.8" r="2.5" />
          </g>
        </svg>
      </span>
      {withName && (
        <span className="brand-text">
          <span className="brand-name">Commons</span>
          {subtitle && <span className="brand-subtitle">{subtitle}</span>}
        </span>
      )}
    </span>
  );
}
