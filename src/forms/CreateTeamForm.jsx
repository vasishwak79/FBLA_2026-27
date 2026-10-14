import React, { useState } from 'react';

export default function CreateTeamForm({ onSubmit, onCancel }) {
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
        <label htmlFor="team-name">Team name</label>
        <input id="team-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="team-tagline">Tagline</label>
        <input id="team-tagline" type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="A short one-liner" />
      </div>
      <div className="field">
        <label htmlFor="team-description">Description</label>
        <textarea id="team-description" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this team own? Who's on it?" />
      </div>
      <p className="field-hint">This request is sent to your company admin for approval before the team appears publicly.</p>
      <div className="page-actions">
        <button type="submit" className="primary">Submit for approval</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
