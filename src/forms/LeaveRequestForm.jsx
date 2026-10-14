import React, { useState } from 'react';

export const LEAVE_TYPES = { vacation: 'Vacation', sick: 'Sick leave', personal: 'Personal' };

export default function LeaveRequestForm({ initialDate, approverLabel, onSubmit, onCancel }) {
  const [startDate, setStartDate] = useState(initialDate || '');
  const [endDate, setEndDate] = useState(initialDate || '');
  const [type, setType] = useState('vacation');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (endDate < startDate) {
      setError('The last day off cannot be before the first.');
      return;
    }
    setError('');
    onSubmit({ startDate, endDate, type, note: note.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field-row">
        <div className="field">
          <label htmlFor="leave-start">First day off</label>
          <input
            id="leave-start"
            type="date"
            required
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              if (!endDate || endDate < e.target.value) setEndDate(e.target.value);
            }}
          />
        </div>
        <div className="field">
          <label htmlFor="leave-end">Last day off</label>
          <input id="leave-end" type="date" required min={startDate} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="leave-type">Type</label>
        <select id="leave-type" value={type} onChange={(e) => setType(e.target.value)}>
          {Object.entries(LEAVE_TYPES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="leave-note">Note (optional)</label>
        <textarea id="leave-note" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      {error && <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.9em' }}>{error}</p>}
      <p className="field-hint">This goes to {approverLabel} for approval.</p>

      <div className="page-actions">
        <button type="submit" className="primary">Request time off</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
