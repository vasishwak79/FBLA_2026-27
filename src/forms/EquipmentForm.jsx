import React, { useState } from 'react';

/** Add something the club owns, or change its details. */
export default function EquipmentForm({ initialValues, onSubmit, onCancel }) {
  const [name, setName] = useState(initialValues?.name || '');
  const [location, setLocation] = useState(initialValues?.location || '');
  const [notes, setNotes] = useState(initialValues?.notes || '');
  const [outOfService, setOutOfService] = useState(Boolean(initialValues?.outOfService));
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Give it a name.');
      return;
    }
    onSubmit({ name: name.trim(), location: location.trim(), notes: notes.trim(), outOfService });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="equipment-name">Name</label>
        <input id="equipment-name" type="text" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. 3D printer 5" />
        <p className="field-hint">Add one entry for each item, so everyone can see which one is free.</p>
      </div>
      <div className="field">
        <label htmlFor="equipment-location">Where it’s kept (optional)</label>
        <input id="equipment-location" type="text" maxLength={80} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Engineering Lab" />
      </div>
      <div className="field">
        <label htmlFor="equipment-notes">Notes (optional)</label>
        <textarea id="equipment-notes" maxLength={300} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Size, materials, or anything to know before using it" />
      </div>
      <div className="field">
        <label className="checkbox-row">
          <input type="checkbox" checked={outOfService} onChange={(e) => setOutOfService(e.target.checked)} />
          {' '}Out of service (nobody can check it out)
        </label>
      </div>

      {error && <p role="alert" className="form-error">{error}</p>}

      <div className="page-actions">
        <button type="submit" className="primary">{initialValues ? 'Save changes' : 'Add equipment'}</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
