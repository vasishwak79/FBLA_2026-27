import React, { useState } from 'react';
import { addDays, todayISO } from '../utils/date.js';
import { MAX_LOAN_DAYS } from '../utils/equipment.js';

/** Borrow a piece of club equipment: what it's for, and when it's coming back. */
export default function CheckOutForm({ item, onSubmit, onCancel }) {
  const today = todayISO();
  const [purpose, setPurpose] = useState('');
  const [dueOn, setDueOn] = useState(addDays(today, 2));
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!purpose.trim()) {
      setError('Say what you’ll use it for.');
      return;
    }
    onSubmit({ purpose: purpose.trim(), dueOn });
  };

  return (
    <form onSubmit={handleSubmit}>
      {(item.location || item.notes) && (
        <p className="equipment-notes">{[item.location, item.notes].filter(Boolean).join(' · ')}</p>
      )}
      <div className="field">
        <label htmlFor="checkout-purpose">What will you use it for?</label>
        <input id="checkout-purpose" type="text" required maxLength={120} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Printing gripper fingers" />
      </div>
      <div className="field">
        <label htmlFor="checkout-due">I’ll return it by</label>
        <input id="checkout-due" type="date" required min={today} max={addDays(today, MAX_LOAN_DAYS)} value={dueOn} onChange={(e) => setDueOn(e.target.value)} />
        <p className="field-hint">Up to {MAX_LOAN_DAYS} days. The day it’s due also shows in your planner.</p>
      </div>

      {error && <p role="alert" className="form-error">{error}</p>}

      <div className="page-actions">
        <button type="submit" className="primary">Check out</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
