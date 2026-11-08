import React from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import {
  ACCENTS, MODES, SURFACES, RADII, DENSITIES, TEXT_SIZES, MOTIONS, DEFAULT_APPEARANCE, sameAppearance,
} from '../../utils/theme.js';

/** A row of text choices (mode, corners, density, text size, motion) as a radio group. */
function OptionGroup({ legend, name, options, value, onChange, hint }) {
  return (
    <fieldset className="picker-group">
      <legend>{legend}</legend>
      <div className="mode-options">
        {options.map((option) => {
          const selected = value === option.key;
          return (
            <label key={option.key} className={`mode-option${selected ? ' is-selected' : ''}`}>
              <input
                type="radio"
                name={name}
                value={option.key}
                checked={selected}
                onChange={() => onChange(option.key)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
      {hint && <p className="field-hint">{hint}</p>}
    </fieldset>
  );
}

/**
 * Everything about how Commons looks. Changes apply (and save)
 * immediately, so people see the result as they pick.
 *
 * `showAdvanced` adds text size, corners, density, animations, and a reset button —
 * shown in Settings, left out of first-time setup to keep that short.
 */
export default function AppearancePicker({ showAdvanced = false }) {
  const { appearance, setAppearance } = useApp();
  const isDefault = sameAppearance(appearance, DEFAULT_APPEARANCE);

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
        <legend>Style</legend>
        <div className="style-options">
          {SURFACES.map((surface) => {
            const selected = appearance.surface === surface.key;
            return (
              <label key={surface.key} className={`style-option${selected ? ' is-selected' : ''}`}>
                <input
                  type="radio"
                  name="appearance-surface"
                  value={surface.key}
                  checked={selected}
                  onChange={() => setAppearance({ surface: surface.key })}
                  className="sr-only"
                />
                <span className={`style-preview is-${surface.key}`} aria-hidden="true">
                  <span className="style-preview-panel" />
                  <span className="style-preview-panel is-small" />
                </span>
                <span className="style-option-text">
                  <strong>{surface.label}</strong>
                  <span>{surface.hint}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <OptionGroup
        legend="Mode"
        name="appearance-mode"
        options={MODES}
        value={appearance.mode}
        onChange={(mode) => setAppearance({ mode })}
      />

      {showAdvanced && (
        <>
          <OptionGroup
            legend="Text size"
            name="appearance-text-size"
            options={TEXT_SIZES}
            value={appearance.textSize}
            onChange={(textSize) => setAppearance({ textSize })}
          />
          <OptionGroup
            legend="Corners"
            name="appearance-radius"
            options={RADII}
            value={appearance.radius}
            onChange={(radius) => setAppearance({ radius })}
          />
          <OptionGroup
            legend="Spacing"
            name="appearance-density"
            options={DENSITIES}
            value={appearance.density}
            onChange={(density) => setAppearance({ density })}
          />
          <OptionGroup
            legend="Animations"
            name="appearance-motion"
            options={MOTIONS}
            value={appearance.motion}
            onChange={(motion) => setAppearance({ motion })}
            hint="Reduced turns off movement such as sliding panels and counting numbers. It is also on automatically when your device asks for less motion."
          />
          <button
            type="button"
            className="ghost small"
            disabled={isDefault}
            onClick={() => setAppearance(DEFAULT_APPEARANCE)}
          >
            <RotateCcw size={14} aria-hidden="true" /> Reset to default look
          </button>
        </>
      )}
    </div>
  );
}
