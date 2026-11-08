import React, { useState } from 'react';

/** Send a question one level up the chain, with an optional note for the next person. */
export default function ReferQuestionForm({ targetName, targetRole, askerName, onSubmit, onCancel }) {
  const [note, setNote] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(note.trim());
  };

  return (
    <form onSubmit={handleSubmit}>
      <p style={{ marginTop: 0 }}>
        The question moves to <strong>{targetName}</strong> ({targetRole}). {askerName} is told who has it now,
        and you'll be notified when it's answered.
      </p>
      <div className="field">
        <label htmlFor="refer-note">Note for {targetName} (optional)</label>
        <textarea
          id="refer-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Why you're sending it up, or what you already know."
        />
        <p className="field-hint">Everyone on the question can read this note.</p>
      </div>
      <div className="page-actions">
        <button type="submit" className="primary">Refer to {targetName}</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
