import React, { useState } from 'react';

const BANNER_PRESETS = [
  { label: 'Indigo', value: 'linear-gradient(135deg, #3a3f9e 0%, #4f5bd5 55%, #7d8cff 100%)' },
  { label: 'Sunset', value: 'linear-gradient(135deg, #8a3d12 0%, #c0632a 55%, #e8944f 100%)' },
  { label: 'Forest', value: 'linear-gradient(135deg, #144d31 0%, #1a7f4e 55%, #4fbf87 100%)' },
  { label: 'Berry', value: 'linear-gradient(135deg, #6b1e4f 0%, #a32c74 55%, #d966ac 100%)' },
  { label: 'Slate', value: 'linear-gradient(135deg, #23283b 0%, #454c6b 55%, #6b7396 100%)' },
  { label: 'Ocean', value: 'linear-gradient(135deg, #0d3b57 0%, #2563a8 55%, #58a6d8 100%)' },
];

const EMOJI_OPTIONS = ['⭐', '🤖', '💼', '🎨', '🎭', '🎵', '⚽', '🔬', '📚', '🌱', '♟️', '🎮', '📷', '🗣️'];

export default function ClubCustomizeForm({ club, onSubmit, onCancel }) {
  const [tagline, setTagline] = useState(club.tagline || '');
  const [description, setDescription] = useState(club.description || '');
  const [accent, setAccent] = useState(club.theme?.accent || '#4f5bd5');
  const [banner, setBanner] = useState(club.theme?.banner || BANNER_PRESETS[0].value);
  const [emoji, setEmoji] = useState(club.theme?.emoji || '⭐');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      profile: { tagline: tagline.trim(), description: description.trim() },
      theme: { accent, accentSoft: `${accent}22`, banner, emoji },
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
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85em' }}>Used for buttons, links, and highlights on your club's pages.</span>
        </div>
      </div>

      <div className="field">
        <label htmlFor="custom-banner">Banner style</label>
        <div className="grid cols-3" style={{ gap: '0.5em' }}>
          {BANNER_PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.label}
              onClick={() => setBanner(preset.value)}
              aria-pressed={banner === preset.value}
              style={{
                background: preset.value,
                height: 44,
                borderRadius: 'var(--radius-sm)',
                border: banner === preset.value ? '3px solid var(--text)' : '1px solid var(--border)',
                color: '#fff',
                fontSize: '0.75em',
                fontWeight: 700,
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="custom-emoji">Club icon</label>
        <div style={{ display: 'flex', gap: '0.3em', flexWrap: 'wrap' }}>
          {EMOJI_OPTIONS.map((e) => (
            <button
              type="button"
              key={e}
              onClick={() => setEmoji(e)}
              aria-pressed={emoji === e}
              aria-label={`Choose ${e} icon`}
              className={emoji === e ? '' : 'ghost'}
              style={{ fontSize: '1.1em', padding: '0.35em 0.55em' }}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div className="page-actions">
        <button type="submit" className="primary">Save customization</button>
        {onCancel && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
