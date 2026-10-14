import React from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { ACCENTS, MODES } from '../../utils/theme.js';

/**
 * Color theme + light/dark choice. Changes apply (and save) immediately, so
 * people see the result as they pick. Used during first-time setup and in
 * Settings.
 */
export default function AppearancePicker() {
  const { appearance, setAppearance } = useApp();

  return (
    <div>
      <fieldset className="picker-group">
        <legend>Color theme</legend>
        <div className="accent-options">
          {ACCENTS.map((accent) => {
            const selected = appearance.accent === accent.key;
            return (
              <label key={accent.key} className={`accent-option${selected ? ' is-selected' : ''}`}>
                <input
                  type="radio"
                  name="appearance-accent"
                  value={accent.key}
                  checked={selected}
                  onChange={() => setAppearance({ accent: accent.key })}
                  className="sr-only"
                />
                <span className="accent-swatch" style={{ background: accent.swatch }} aria-hidden="true">
                  {selected && <Check size={16} />}
                </span>
                <span>{accent.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="picker-group">
        <legend>Mode</legend>
        <div className="mode-options">
          {MODES.map((mode) => {
            const selected = appearance.mode === mode.key;
            return (
              <label key={mode.key} className={`mode-option${selected ? ' is-selected' : ''}`}>
                <input
                  type="radio"
                  name="appearance-mode"
                  value={mode.key}
                  checked={selected}
                  onChange={() => setAppearance({ mode: mode.key })}
                  className="sr-only"
                />
                {mode.label}
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
