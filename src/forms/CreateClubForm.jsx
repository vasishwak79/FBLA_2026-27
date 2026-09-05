import React, { useState } from 'react';

export default function CreateClubForm({ onSubmit, onCancel }) {
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name: name.trim(), tagline: tagline.trim(), description: description.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="club-name">Club name</label>
        <input id="club-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="club-tagline">Tagline</label>
        <input id="club-tagline" type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="A short one-liner" />
      </div>
      <div className="field">
        <label htmlFor="club-description">Description</label>
        <textarea id="club-description" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this club do? Who should join?" />
      </div>
      <p className="field-hint">This request is sent to the school admin for approval before the club appears publicly.</p>
      <div className="page-actions">
        <button type="submit" className="primary">Submit for approval</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
