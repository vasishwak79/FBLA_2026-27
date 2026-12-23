import React, { useState } from 'react';

/** Create or edit a project: a named group of tasks with its own progress bar. */
export default function ProjectForm({ initialValues, onSubmit, onCancel }) {
  const [name, setName] = useState(initialValues?.name || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Give the project a name.');
      return;
    }
    onSubmit({ name: name.trim(), description: description.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="project-name">Project name</label>
        <input id="project-name" type="text" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Regional competition" />
      </div>
      <div className="field">
        <label htmlFor="project-description">What is it for? (optional)</label>
        <textarea id="project-description" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      {error && <p role="alert" className="form-error">{error}</p>}

      <div className="page-actions">
        <button type="submit" className="primary">{initialValues ? 'Save changes' : 'Create project'}</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
