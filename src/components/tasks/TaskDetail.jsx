import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, DoorOpen, Pencil, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { nextId } from '../../utils/id.js';
import { formatDateTime } from '../../utils/date.js';
import { TASK_STATUSES, getTaskNeeds, taskPriority, taskStatusLabel } from '../../utils/tasks.js';
import Avatar from '../common/Avatar.jsx';
import Badge from '../common/Badge.jsx';
import DueDate from './DueDate.jsx';

const NEED_BADGES = {
  waiting: { tone: 'warning', label: 'Waiting' },
  ready: { tone: 'success', label: 'Approved' },
  denied: { tone: 'danger', label: 'Denied' },
};

/**
 * Everything about one task, shown in a dialog: its facts, checklist, the
 * resources it needs, and its comments. `canWork` (it's yours, or you run the
 * team) allows changes; everyone on the team can read it and comment.
 */
export default function TaskDetail({ task, project, canWork, canManage, canBookRoom, onMove, onEdit, onDelete, onRequestResource, onBookRoom }) {
  const { state, dispatch, currentUser, usersById } = useApp();
  const [newItem, setNewItem] = useState('');
  const [comment, setComment] = useState('');
  const assignee = usersById[task.assigneeId];
  const priority = taskPriority(task.priority);
  const needs = getTaskNeeds(state, task);

  const saveChecklist = (checklist) => {
    dispatch({ type: 'UPDATE_TASK', taskId: task.id, patch: { checklist }, by: currentUser.id });
  };
  const addItem = (e) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    saveChecklist([...task.checklist, { id: nextId('ck'), text: newItem.trim(), done: false }]);
    setNewItem('');
  };
  const addComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    dispatch({ type: 'COMMENT_TASK', taskId: task.id, by: currentUser.id, text: comment.trim() });
    setComment('');
  };

  return (
    <div className="task-detail">
      {task.description && <p className="task-description">{task.description}</p>}

      <dl className="task-meta">
        <div>
          <dt>{canWork ? <label htmlFor="task-detail-status">Status</label> : 'Status'}</dt>
          <dd>
            {canWork ? (
              <select id="task-detail-status" value={task.status} onChange={(e) => onMove(e.target.value)}>
                {TASK_STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            ) : taskStatusLabel(task.status)}
          </dd>
        </div>
        <div>
          <dt>Assigned to</dt>
          <dd>{assignee ? <span className="task-assignee"><Avatar name={assignee.name} size="small" /> {assignee.name}</span> : 'Nobody yet'}</dd>
        </div>
        <div><dt>Priority</dt><dd><Badge tone={priority.tone}>{priority.label}</Badge></dd></div>
        <div><dt>Due</dt><dd>{task.dueDate ? <DueDate task={task} /> : 'No date'}</dd></div>
        <div><dt>Project</dt><dd>{project?.name || 'None'}</dd></div>
      </dl>

      <section aria-labelledby="task-checklist-heading">
        <h3 id="task-checklist-heading">Checklist</h3>
        {task.checklist.length === 0 && <p className="field-hint">No steps yet.</p>}
        {task.checklist.length > 0 && (
          <ul className="task-checklist">
            {task.checklist.map((item) => (
              <li key={item.id}>
                <label className={item.done ? 'is-done' : ''}>
                  <input
                    type="checkbox"
                    checked={item.done}
                    disabled={!canWork}
                    onChange={() => saveChecklist(task.checklist.map((i) => (i.id === item.id ? { ...i, done: !i.done } : i)))}
                  />
                  {item.text}
                </label>
                {canWork && (
                  <button
                    type="button"
                    className="ghost icon-btn small"
                    aria-label={`Remove step: ${item.text}`}
                    onClick={() => saveChecklist(task.checklist.filter((i) => i.id !== item.id))}
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {canWork && (
          <form className="task-inline-form" onSubmit={addItem}>
            <input type="text" aria-label="New checklist step" placeholder="Add a step" maxLength={120} value={newItem} onChange={(e) => setNewItem(e.target.value)} />
            <button type="submit" className="ghost">Add</button>
          </form>
        )}
      </section>

      <section aria-labelledby="task-needs-heading">
        <h3 id="task-needs-heading">What this task needs</h3>
        {needs.length === 0 && <p className="field-hint">No equipment or rooms requested for this task.</p>}
        {needs.length > 0 && (
          <ul className="task-needs">
            {needs.map((need) => (
              <li key={need.id}>
                {need.type === 'room' ? <DoorOpen size={16} aria-hidden="true" /> : <ClipboardList size={16} aria-hidden="true" />}
                <span>
                  <Link to={need.link}>{need.title}</Link>
                  {need.waitingOn && <span className="task-need-note">Waiting on {need.waitingOn}</span>}
                </span>
                <Badge tone={NEED_BADGES[need.state].tone}>{NEED_BADGES[need.state].label}</Badge>
              </li>
            ))}
          </ul>
        )}
        {canWork && (
          <div className="page-actions">
            <button type="button" className="ghost small" onClick={onRequestResource}>
              <ClipboardList size={14} aria-hidden="true" /> Request equipment
            </button>
            {canBookRoom && (
              <button type="button" className="ghost small" onClick={onBookRoom}>
                <DoorOpen size={14} aria-hidden="true" /> Request a room
              </button>
            )}
          </div>
        )}
      </section>

      <section aria-labelledby="task-comments-heading">
        <h3 id="task-comments-heading">Comments</h3>
        {task.comments.length > 0 && (
          <ul className="task-comments">
            {task.comments.map((c) => (
              <li key={c.id}>
                <Avatar name={usersById[c.by]?.name} size="small" />
                <div>
                  <strong>{usersById[c.by]?.name || 'Someone'}</strong> <time dateTime={c.at}>{formatDateTime(c.at)}</time>
                  <p>{c.text}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <form className="task-inline-form" onSubmit={addComment}>
          <input type="text" aria-label="Write a comment" placeholder="Write a comment" maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
          <button type="submit" className="primary">Post</button>
        </form>
      </section>

      {canManage && (
        <div className="page-actions task-detail-actions">
          <button type="button" className="ghost" onClick={onEdit}><Pencil size={15} aria-hidden="true" /> Edit task</button>
          <button type="button" className="danger" onClick={onDelete}><Trash2 size={15} aria-hidden="true" /> Delete task</button>
        </div>
      )}
    </div>
  );
}
