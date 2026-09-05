import React, { useState } from 'react';

export default function PlannerItemForm({ initialValues, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initialValues?.title || '');
  const [date, setDate] = useState(initialValues?.date || '');
  const [time, setTime] = useState(initialValues?.time || '');
  const [notes, setNotes] = useState(initialValues?.notes || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ title: title.trim(), date, time, notes: notes.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="plan-title">Title</label>
        <input id="plan-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="plan-date">Date</label>
          <input id="plan-date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="plan-time">Time (optional)</label>
          <input id="plan-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="plan-notes">Notes (optional)</label>
        <textarea id="plan-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="page-actions">
        <button type="submit" className="primary">Save</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
