import React, { useState } from 'react';

/** Proposing a new team (or club, in a school); the admin approves it. `terms` comes from utils/terms.js. */
export default function CreateTeamForm({ terms, onSubmit, onCancel }) {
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
        <label htmlFor="team-name">{terms.Group} name</label>
        <input id="team-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="team-tagline">Tagline</label>
        <input id="team-tagline" type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="A short one-liner" />
      </div>
      <div className="field">
        <label htmlFor="team-description">Description</label>
        <textarea id="team-description" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder={terms.kind === 'school' ? 'What does the club do? Who is it for?' : "What does this team own? Who's on it?"} />
      </div>
      <p className="field-hint">
        {terms.kind === 'school'
          ? "This goes to your school admin. Once it's approved you'll be its advisor, with a code to share so people can join."
          : `This request is sent to your ${terms.admin} for approval before the ${terms.group} appears for everyone. You'll be its ${terms.leader}.`}
      </p>
      <div className="page-actions">
        <button type="submit" className="primary">Submit for approval</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
