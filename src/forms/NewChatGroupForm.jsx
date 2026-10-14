import React, { useState } from 'react';

/** Managers create a group and pick which company members belong to it. */
export default function NewChatGroupForm({ companyMembers, onSubmit, onCancel }) {
  const [name, setName] = useState('');
  const [selected, setSelected] = useState(() => new Set());

  const toggle = (userId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name: name.trim(), memberIds: Array.from(selected) });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="chat-group-name">Group name</label>
        <input id="chat-group-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Engineering Team" />
      </div>

      <div className="field">
        <label>Add members</label>
        {companyMembers.length === 0 ? (
          <p className="field-hint">No other employees in your company yet.</p>
        ) : (
          <div style={{ maxHeight: 220, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '0.5em' }}>
            {companyMembers.map((u) => (
              <label key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5em', fontWeight: 400, padding: '0.3em 0.2em' }}>
                <input
                  type="checkbox"
                  style={{ width: 'auto' }}
                  checked={selected.has(u.id)}
                  onChange={() => toggle(u.id)}
                />
                {u.name} <span style={{ color: 'var(--text-faint)', fontSize: '0.85em' }}>({u.title || u.role})</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="page-actions">
        <button type="submit" className="primary">Create group</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
