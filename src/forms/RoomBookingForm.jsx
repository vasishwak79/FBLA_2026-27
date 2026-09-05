import React, { useState } from 'react';

export default function RoomBookingForm({ rooms, manageableClubs, onSubmit, onCancel }) {
  const [clubId, setClubId] = useState(manageableClubs[0]?.id || '');
  const [roomId, setRoomId] = useState(rooms[0]?.id || '');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [purpose, setPurpose] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (endTime && startTime && endTime <= startTime) {
      setError('End time must be after start time.');
      return;
    }
    setError('');
    onSubmit({ clubId, roomId, date, startTime, endTime, purpose: purpose.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="booking-club">Booking for club</label>
        <select id="booking-club" required value={clubId} onChange={(e) => setClubId(e.target.value)}>
          {manageableClubs.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="booking-room">Room</label>
        <select id="booking-room" required value={roomId} onChange={(e) => setRoomId(e.target.value)}>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>{r.name} (cap. {r.capacity})</option>
          ))}
        </select>
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="booking-date">Date</label>
          <input id="booking-date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="booking-start">Start time</label>
          <input id="booking-start" type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="booking-end">End time</label>
          <input id="booking-end" type="time" required value={endTime} onChange={(e) => setEndTime(e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="booking-purpose">Purpose</label>
        <textarea id="booking-purpose" required value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Weekly chapter meeting" />
      </div>

      {error && <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.9em' }}>{error}</p>}

      <div className="page-actions">
        <button type="submit" className="primary">Submit request</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
