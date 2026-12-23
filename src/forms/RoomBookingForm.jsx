import React, { useState } from 'react';
import { bookingConflicts, roomSchedule } from '../utils/roomBookings.js';
import { formatClock, formatFriendlyDate } from '../utils/date.js';

const clockRange = (b) => `${formatClock(b.startTime)} – ${formatClock(b.endTime)}`;

/**
 * Ask for a room. Once a room and day are picked it lists what's already on
 * that day; a time that clashes with an approved booking can't be sent.
 * `visibleTeams` are the ones this person may see by name; any other is just
 * "another club". `initialValues` ({ purpose }) lets a task fill in the purpose.
 */
export default function RoomBookingForm({ terms, rooms, manageableTeams, bookings, visibleTeams, initialValues, onSubmit, onCancel }) {
  const [teamId, setTeamId] = useState(manageableTeams[0]?.id || '');
  const [roomId, setRoomId] = useState(rooms[0]?.id || '');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [purpose, setPurpose] = useState(initialValues?.purpose || '');
  const [error, setError] = useState('');

  const room = rooms.find((r) => r.id === roomId);
  const wanted = { roomId, date, startTime, endTime };
  const schedule = room && date ? roomSchedule(bookings, roomId, date) : [];
  const timesPicked = date && startTime && endTime && startTime < endTime;
  const conflicts = timesPicked ? bookingConflicts(bookings, wanted) : { approved: [], pending: [] };
  const taken = conflicts.approved.length > 0;
  const freeRooms = taken
    ? rooms.filter((r) => bookingConflicts(bookings, { ...wanted, roomId: r.id }).approved.length === 0)
    : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (endTime && startTime && endTime <= startTime) {
      setError('End time must be after start time.');
      return;
    }
    if (taken) {
      setError(`${room.name} is already booked then. Pick another time or room.`);
      return;
    }
    setError('');
    onSubmit({ teamId, roomId, date, startTime, endTime, purpose: purpose.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="booking-team">Booking for {terms.group}</label>
        <select id="booking-team" required value={teamId} onChange={(e) => setTeamId(e.target.value)}>
          {manageableTeams.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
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

      {/* Always present, so screen readers announce the schedule when it changes. */}
      <div role="status">
        {room && date && (
          <div className="booking-schedule">
            <p><strong>{room.name}, {formatFriendlyDate(date)}</strong></p>
            {schedule.length === 0 ? (
              <p>Nothing booked that day yet.</p>
            ) : (
              <ul>
                {schedule.map((b) => (
                  <li key={b.id}>
                    {clockRange(b)}: {visibleTeams.find((t) => t.id === b.teamId)?.name || `another ${terms.group}`} ({b.status === 'approved' ? 'booked' : 'requested'})
                  </li>
                ))}
              </ul>
            )}
            {taken && (
              <p className="booking-problem is-error">
                That time is taken.{' '}
                {freeRooms.length > 0 ? `Free then: ${freeRooms.map((r) => r.name).join(', ')}.` : 'No other room is free then.'}
              </p>
            )}
            {!taken && conflicts.pending.length > 0 && (
              <p className="booking-problem is-warning">
                Someone else has asked for an overlapping time. You can still send this; the {terms.admin} can only approve one.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="field">
        <label htmlFor="booking-purpose">Purpose</label>
        <textarea id="booking-purpose" required value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder={terms.kind === 'school' ? 'e.g. Weekly club meeting' : 'e.g. Weekly team standup'} />
      </div>

      {error && <p role="alert" className="form-error">{error}</p>}

      <div className="page-actions">
        <button type="submit" className="primary">Submit request</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
