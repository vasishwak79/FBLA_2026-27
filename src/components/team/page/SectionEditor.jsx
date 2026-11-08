import React from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus, X } from 'lucide-react';
import { nextId } from '../../../utils/id.js';
import { SECTION_TYPES, safeUrl } from '../../../utils/teamPage.js';

/**
 * Editing one page section in forms/TeamPageForm.jsx: its title, the fields
 * for its type, and buttons to move or remove it.
 */
export default function SectionEditor({ section, index, count, terms, onChange, onMove, onRemove }) {
  const type = SECTION_TYPES.find((t) => t.key === section.type);
  const id = (field) => `section-${section.id}-${field}`;
  const label = section.title?.trim() || type.label;
  const set = (patch) => onChange({ ...section, ...patch });

  const setItem = (itemId, patch) => set({ items: section.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)) });
  const removeItem = (itemId) => set({ items: section.items.filter((item) => item.id !== itemId) });
  const addItem = (blank) => set({ items: [...section.items, { id: nextId('item'), ...blank }] });

  return (
    <fieldset className="section-editor">
      <legend className="sr-only">{type.label} section: {label}</legend>
      <div className="section-editor-head">
        <span className="section-type-pill">{type.label}</span>
        <div className="section-editor-tools">
          <button type="button" className="ghost icon-btn small" aria-label={`Move "${label}" up`} disabled={index === 0} onClick={() => onMove(-1)}>
            <ArrowUp size={14} aria-hidden="true" />
          </button>
          <button type="button" className="ghost icon-btn small" aria-label={`Move "${label}" down`} disabled={index === count - 1} onClick={() => onMove(1)}>
            <ArrowDown size={14} aria-hidden="true" />
          </button>
          <button type="button" className="ghost icon-btn small" aria-label={`Remove "${label}"`} onClick={onRemove}>
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="field">
        <label htmlFor={id('title')}>Heading</label>
        <input id={id('title')} type="text" maxLength={80} value={section.title} onChange={(e) => set({ title: e.target.value })} />
      </div>

      {section.type === 'text' && (
        <div className="field">
          <label htmlFor={id('body')}>Text</label>
          <textarea id={id('body')} rows={5} value={section.body} onChange={(e) => set({ body: e.target.value })} />
          <p className="field-hint">Leave a blank line between paragraphs. Start a line with “- ” to make a bulleted list.</p>
        </div>
      )}

      {section.type === 'meeting' && (
        <>
          <div className="field">
            <label htmlFor={id('when')}>When</label>
            <input id={id('when')} type="text" placeholder="e.g. Tuesdays, 3:15 – 4:15 PM" value={section.when} onChange={(e) => set({ when: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor={id('where')}>Where</label>
            <input id={id('where')} type="text" placeholder="e.g. Room 204" value={section.where} onChange={(e) => set({ where: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor={id('notes')}>Notes (optional)</label>
            <input id={id('notes')} type="text" value={section.notes} onChange={(e) => set({ notes: e.target.value })} />
          </div>
        </>
      )}

      {section.type === 'announcements' && (
        <div className="section-items">
          {section.items.map((item, i) => (
            <div key={item.id} className="section-item">
              <div className="field">
                <label htmlFor={id(`date-${item.id}`)}>Date</label>
                <input id={id(`date-${item.id}`)} type="date" value={item.date} onChange={(e) => setItem(item.id, { date: e.target.value })} />
              </div>
              <div className="field" style={{ flex: 3 }}>
                <label htmlFor={id(`text-${item.id}`)}>Announcement {i + 1}</label>
                <textarea id={id(`text-${item.id}`)} rows={2} value={item.text} onChange={(e) => setItem(item.id, { text: e.target.value })} />
              </div>
              <button type="button" className="ghost icon-btn small" aria-label={`Remove announcement ${i + 1}`} onClick={() => removeItem(item.id)}>
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          ))}
          <button type="button" className="ghost small" onClick={() => addItem({ date: '', text: '' })}>
            <Plus size={14} aria-hidden="true" /> Add announcement
          </button>
        </div>
      )}

      {section.type === 'links' && (
        <div className="section-items">
          {section.items.map((item, i) => {
            const invalid = item.url.trim() && !safeUrl(item.url);
            return (
              <div key={item.id} className="section-item">
                <div className="field">
                  <label htmlFor={id(`label-${item.id}`)}>Link {i + 1} text</label>
                  <input id={id(`label-${item.id}`)} type="text" value={item.label} onChange={(e) => setItem(item.id, { label: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor={id(`url-${item.id}`)}>Web address</label>
                  <input
                    id={id(`url-${item.id}`)}
                    type="url"
                    placeholder="https://"
                    value={item.url}
                    aria-invalid={invalid || undefined}
                    aria-describedby={invalid ? id(`url-error-${item.id}`) : undefined}
                    onChange={(e) => setItem(item.id, { url: e.target.value })}
                  />
                  {invalid && <p className="field-error" id={id(`url-error-${item.id}`)}>Use a web address that starts with http or https.</p>}
                </div>
                <button type="button" className="ghost icon-btn small" aria-label={`Remove link ${i + 1}`} onClick={() => removeItem(item.id)}>
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
            );
          })}
          <button type="button" className="ghost small" onClick={() => addItem({ label: '', url: '' })}>
            <Plus size={14} aria-hidden="true" /> Add link
          </button>
        </div>
      )}

      {section.type === 'people' && (
        <p className="field-hint" style={{ margin: 0 }}>
          Lists the {terms.leader} and every {terms.lead} automatically, from the Members tab.
        </p>
      )}
    </fieldset>
  );
}
