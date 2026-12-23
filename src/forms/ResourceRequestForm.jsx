import React, { useState } from 'react';

/** Ask for equipment or supplies. `initialValues` ({ reason }) lets a task fill in why. */
export default function ResourceRequestForm({ initialValues, onSubmit, onCancel }) {
  const [item, setItem] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState(initialValues?.reason || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ item: item.trim(), quantity: Number(quantity) || 1, reason: reason.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field-row">
        <div className="field" style={{ flex: 3 }}>
          <label htmlFor="req-item">Item / resource</label>
          <input id="req-item" type="text" required value={item} onChange={(e) => setItem(e.target.value)} placeholder="e.g. Second monitor" />
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor="req-qty">Quantity</label>
          <input id="req-qty" type="number" min={1} required value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="req-reason">Why do you need it?</label>
        <textarea id="req-reason" required value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
      <p className="field-hint">Your manager reviews this first, then forwards approved requests to the company admin.</p>
      <div className="page-actions">
        <button type="submit" className="primary">Submit request</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
