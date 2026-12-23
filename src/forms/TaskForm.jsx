import React, { useState } from 'react';
import { TASK_PRIORITIES } from '../utils/tasks.js';

/** Create or edit a task. `members` are the people it can be assigned to. */
export default function TaskForm({ initialValues, projects, members, currentUserId, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [projectId, setProjectId] = useState(initialValues?.projectId || '');
  const [assigneeId, setAssigneeId] = useState(initialValues?.assigneeId || '');
  const [dueDate, setDueDate] = useState(initialValues?.dueDate || '');
  const [priority, setPriority] = useState(initialValues?.priority || 'medium');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Give the task a title.');
      return;
    }
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      projectId: projectId || null,
      assigneeId: assigneeId || null,
      dueDate,
      priority,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="task-title">What needs to be done?</label>
        <input id="task-title" type="text" required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="task-description">Details (optional)</label>
        <textarea id="task-description" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="task-assignee">Assigned to</label>
          <select id="task-assignee" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
            <option value="">Nobody yet</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}{m.id === currentUserId ? ' (you)' : ''}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="task-project">Project</label>
          <select id="task-project" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">No project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="task-due">Due date (optional)</label>
          <input id="task-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="task-priority">Priority</label>
          <select id="task-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
            {TASK_PRIORITIES.map((p) => (
              <option key={p.key} value={p.key}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <p role="alert" className="form-error">{error}</p>}

      <div className="page-actions">
        <button type="submit" className="primary">{initialValues?.id ? 'Save changes' : 'Create task'}</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
