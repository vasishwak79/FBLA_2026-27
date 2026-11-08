import React, { useMemo, useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { TEAM_ICONS, TEAM_ICON_KEYS } from '../utils/teamIcons.js';
import {
  PAGE_TEMPLATES, SECTION_TYPES, MAX_SECTIONS, createSection, starterSections, getTeamPage, safeUrl,
} from '../utils/teamPage.js';
import SectionEditor from '../components/team/page/SectionEditor.jsx';
import TeamPage from '../components/team/page/TeamPage.jsx';

const clone = (value) => JSON.parse(JSON.stringify(value));

/**
 * The page editor for a team or club, for its manager/advisor and leads/officers.
 * Pick a template, edit the name and look, and add, edit, reorder, or remove
 * sections. The preview beside the form updates as you type; nothing is saved
 * until "Save page".
 */
export default function TeamPageForm({ team, terms, leaders, memberCount, onSave }) {
  const initial = useMemo(() => ({
    name: team.name,
    tagline: team.tagline || '',
    accent: team.theme?.accent || '#0f766e',
    icon: team.theme?.icon || 'star',
    page: clone(getTeamPage(team, terms)),
  }), [team, terms]);
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState('');
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const sections = draft.page.sections;

  const set = (patch) => setDraft((prev) => ({ ...prev, ...patch }));
  const setSections = (next) => setDraft((prev) => ({ ...prev, page: { ...prev.page, sections: next } }));
  const setTemplate = (template) => setDraft((prev) => ({ ...prev, page: { ...prev.page, template } }));

  const updateSection = (index, section) => setSections(sections.map((s, i) => (i === index ? section : s)));
  const moveSection = (index, delta) => {
    const next = [...sections];
    const [moved] = next.splice(index, 1);
    next.splice(index + delta, 0, moved);
    setSections(next);
  };
  const removeSection = (index) => setSections(sections.filter((_, i) => i !== index));
  const addSection = (type) => setSections([...sections, createSection(type, terms)]);

  const applySuggested = () => {
    if (!window.confirm('Replace all sections with this template\'s suggested ones? Your current sections will be removed.')) return;
    setSections(starterSections(draft.page.template, { ...team, name: draft.name }, terms));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError(`Give the ${terms.group} a name.`);
      return;
    }
    const badLink = sections.some((s) => s.type === 'links' && s.items.some((item) => item.url.trim() && !safeUrl(item.url)));
    if (badLink) {
      setError('Fix the web addresses marked below before saving.');
      return;
    }
    setError('');
    // Tidy links into full addresses before saving.
    const page = {
      ...draft.page,
      sections: sections.map((s) => (s.type === 'links'
        ? { ...s, items: s.items.map((item) => ({ ...item, url: safeUrl(item.url) || item.url })) }
        : s)),
    };
    onSave({ ...draft, name: draft.name.trim(), tagline: draft.tagline.trim(), page });
  };

  return (
    <div className="page-editor">
      <form className="page-editor-form" onSubmit={handleSubmit} noValidate>
        <fieldset className="editor-group">
          <legend>Name and look</legend>
          <div className="field">
            <label htmlFor="page-name">{terms.Group} name</label>
            <input id="page-name" type="text" required maxLength={60} value={draft.name} onChange={(e) => set({ name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="page-tagline">Tagline</label>
            <input id="page-tagline" type="text" maxLength={100} value={draft.tagline} onChange={(e) => set({ tagline: e.target.value })} />
          </div>
          <div className="field-row">
            <div className="field" style={{ flex: '0 0 auto' }}>
              <label htmlFor="page-accent">Color</label>
              <input id="page-accent" type="color" value={draft.accent} onChange={(e) => set({ accent: e.target.value })} style={{ width: 56, padding: 2 }} />
            </div>
            <div className="field">
              <span className="field-label" id="page-icon-label">Icon</span>
              <div className="icon-picker" role="group" aria-labelledby="page-icon-label">
                {TEAM_ICON_KEYS.map((key) => {
                  const { label, Icon } = TEAM_ICONS[key];
                  const selected = draft.icon === key;
                  return (
                    <button
                      type="button"
                      key={key}
                      onClick={() => set({ icon: key })}
                      aria-pressed={selected}
                      aria-label={label}
                      title={label}
                      className={`icon-picker-option${selected ? ' is-selected' : ''}`}
                      style={selected ? { color: draft.accent, borderColor: draft.accent } : undefined}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset className="editor-group">
          <legend>Template</legend>
          <div className="template-options">
            {PAGE_TEMPLATES.map((template) => {
              const selected = draft.page.template === template.key;
              return (
                <label key={template.key} className={`template-option${selected ? ' is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="page-template"
                    value={template.key}
                    checked={selected}
                    onChange={() => setTemplate(template.key)}
                    className="sr-only"
                  />
                  <span className={`template-thumb thumb-${template.key}`} aria-hidden="true"><i /><i /><i /><i /></span>
                  <strong>{template.label}</strong>
                  <span className="template-hint">{template.hint}</span>
                </label>
              );
            })}
          </div>
          <button type="button" className="ghost small" onClick={applySuggested}>
            <RotateCcw size={14} aria-hidden="true" /> Use this template's suggested sections
          </button>
        </fieldset>

        <fieldset className="editor-group">
          <legend>Sections</legend>
          {sections.length === 0 && <p className="field-hint">No sections yet. Add one below.</p>}
          {sections.map((section, index) => (
            <SectionEditor
              key={section.id}
              section={section}
              index={index}
              count={sections.length}
              terms={terms}
              onChange={(next) => updateSection(index, next)}
              onMove={(delta) => moveSection(index, delta)}
              onRemove={() => removeSection(index)}
            />
          ))}
          <div className="add-section">
            <span className="field-label">Add a section</span>
            <div className="add-section-buttons">
              {SECTION_TYPES.map((type) => (
                <button
                  key={type.key}
                  type="button"
                  className="ghost small"
                  title={type.hint}
                  disabled={sections.length >= MAX_SECTIONS}
                  onClick={() => addSection(type.key)}
                >
                  <Plus size={14} aria-hidden="true" /> {type.label}
                </button>
              ))}
            </div>
          </div>
        </fieldset>

        {error && <p role="alert" className="field-error">{error}</p>}
        <div className="page-actions page-editor-actions">
          <button type="submit" className="primary" disabled={!dirty}>Save page</button>
          <button type="button" className="ghost" disabled={!dirty} onClick={() => { setDraft(initial); setError(''); }}>
            Discard changes
          </button>
          {dirty && <span className="field-hint" style={{ margin: 0 }}>Unsaved changes</span>}
        </div>
      </form>

      <aside className="page-editor-preview" aria-label="Preview">
        <p className="page-editor-preview-label">Preview</p>
        <div className="preview-frame">
          <TeamPage
            page={draft.page}
            tagline={draft.tagline}
            accent={draft.accent}
            leaders={leaders}
            memberCount={memberCount}
            terms={terms}
            preview
          />
        </div>
      </aside>
    </div>
  );
}
