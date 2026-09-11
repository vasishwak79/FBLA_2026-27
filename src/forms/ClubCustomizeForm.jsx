import React, { useState } from 'react';
import { CLUB_ICONS, CLUB_ICON_KEYS } from '../utils/clubIcons.js';

export default function ClubCustomizeForm({ club, onSubmit, onCancel }) {
  const [tagline, setTagline] = useState(club.tagline || '');
  const [description, setDescription] = useState(club.description || '');
  const [accent, setAccent] = useState(club.theme?.accent || '#2f4b3c');
  const [icon, setIcon] = useState(club.theme?.icon || 'star');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      profile: { tagline: tagline.trim(), description: description.trim() },
      theme: { accent, accentSoft: `${accent}22`, icon },
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="custom-tagline">Tagline</label>
        <input id="custom-tagline" type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="custom-description">Description</label>
        <textarea id="custom-description" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      <div className="field">
        <label htmlFor="custom-accent">Accent color</label>
        <div style={{ display: 'flex', gap: '0.6em', alignItems: 'center' }}>
          <input id="custom-accent" type="color" value={accent} onChange={(e) => setAccent(e.target.value)} style={{ width: 56, padding: 2 }} />
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85em' }}>Used for your banner, badges, and highlights on your club's pages.</span>
        </div>
      </div>

      <div className="field">
        <label htmlFor="custom-icon">Club icon</label>
        <div className="icon-picker" id="custom-icon">
          {CLUB_ICON_KEYS.map((key) => {
            const { Icon, label } = CLUB_ICONS[key];
            const selected = icon === key;
            return (
              <button
                type="button"
                key={key}
                onClick={() => setIcon(key)}
                aria-pressed={selected}
                aria-label={label}
                title={label}
                className={`icon-picker-option${selected ? ' is-selected' : ''}`}
                style={selected ? { borderColor: accent, color: accent, background: `${accent}14` } : undefined}
              >
                <Icon size={18} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="page-actions">
        <button type="submit" className="primary">Save customization</button>
        {onCancel && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
