import React, { useState } from 'react';

export default function EventForm({ initialValues, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initialValues?.title || '');
  const [date, setDate] = useState(initialValues?.date || '');
  const [startTime, setStartTime] = useState(initialValues?.startTime || '');
  const [endTime, setEndTime] = useState(initialValues?.endTime || '');
  const [location, setLocation] = useState(initialValues?.location || '');
  const [description, setDescription] = useState(initialValues?.description || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ title: title.trim(), date, startTime, endTime, location: location.trim(), description: description.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="event-title">Event title</label>
        <input id="event-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="event-date">Date</label>
          <input id="event-date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="event-start">Start time</label>
          <input id="event-start" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="event-end">End time</label>
          <input id="event-end" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="event-location">Location</label>
        <input id="event-location" type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Conference Room A" />
      </div>
      <div className="field">
        <label htmlFor="event-description">Description (optional)</label>
        <textarea id="event-description" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="page-actions">
        <button type="submit" className="primary">Save event</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
