import React, { useState } from 'react';
import { WORKSPACE_TYPES } from '../utils/terms.js';

/** The platform owner adding a school or organization directly — creates it and its admin account together, both approved immediately. */
export default function AddCompanyForm({ onSubmit, onCancel }) {
  const [type, setType] = useState('school');
  const [companyName, setCompanyName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (adminPassword.length < 6) {
      setError('Admin password must be at least 6 characters.');
      return;
    }
    setError('');
    onSubmit({
      company: { type, name: companyName.trim(), tagline: tagline.trim(), description: description.trim() },
      admin: { name: adminName.trim(), email: adminEmail.trim(), password: adminPassword, title: type === 'school' ? 'School admin' : 'Company admin' },
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset className="picker-group">
        <legend>Type</legend>
        <div className="mode-options">
          {WORKSPACE_TYPES.map((option) => (
            <label key={option.key} className={`mode-option${type === option.key ? ' is-selected' : ''}`}>
              <input
                type="radio"
                name="add-company-type"
                value={option.key}
                checked={type === option.key}
                onChange={() => setType(option.key)}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
        <p className="field-hint">{WORKSPACE_TYPES.find((t) => t.key === type).hint}</p>
      </fieldset>

      <fieldset>
        <legend>{type === 'school' ? 'School' : 'Organization'}</legend>
        <div className="field">
          <label htmlFor="add-company-name">Name</label>
          <input id="add-company-name" type="text" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="add-company-tagline">Tagline</label>
          <input id="add-company-tagline" type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="add-company-description">Description</label>
          <textarea id="add-company-description" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </fieldset>

      <fieldset>
        <legend>Its admin account</legend>
        <div className="field">
          <label htmlFor="add-admin-name">Name</label>
          <input id="add-admin-name" type="text" required value={adminName} onChange={(e) => setAdminName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="add-admin-email">Email</label>
          <input id="add-admin-email" type="email" required value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="add-admin-password">Temporary password</label>
          <input id="add-admin-password" type="text" required minLength={6} value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} />
        </div>
      </fieldset>

      {error && <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.9em' }}>{error}</p>}

      <div className="page-actions">
        <button type="submit" className="primary">Add {type === 'school' ? 'school' : 'organization'}</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
