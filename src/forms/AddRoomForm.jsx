import React, { useState } from 'react';

export default function AddRoomForm({ onSubmit, onCancel }) {
  const [name, setName] = useState('');
  const [building, setBuilding] = useState('');
  const [capacity, setCapacity] = useState(10);
  const [features, setFeatures] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name: name.trim(), building: building.trim(), capacity: Number(capacity) || 0, features: features.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="room-name">Room name</label>
        <input id="room-name" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="room-building">Building / floor</label>
          <input id="room-building" value={building} onChange={(e) => setBuilding(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="room-capacity">Capacity</label>
          <input id="room-capacity" type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="room-features">Features</label>
        <input id="room-features" value={features} onChange={(e) => setFeatures(e.target.value)} placeholder="e.g. Projector, whiteboard" />
      </div>
      <div className="page-actions">
        <button type="submit" className="primary">Add room</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
