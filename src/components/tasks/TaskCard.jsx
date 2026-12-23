import React from 'react';
import { CheckSquare, CircleCheck, CircleX, Hourglass, MessageSquare } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import Badge from '../common/Badge.jsx';
import DueDate from './DueDate.jsx';
import { TASK_STATUSES, taskPriority } from '../../utils/tasks.js';

/** What the task needs, in a line or two: anything held up first, otherwise that it's all ready. */
function NeedsSummary({ needs }) {
  if (needs.length === 0) return null;
  const open = needs.filter((n) => n.state !== 'ready');
  if (open.length === 0) {
    return (
      <p className="task-need is-ready">
        <CircleCheck size={14} aria-hidden="true" />
        <span>{needs.length === 1 ? `${needs[0].title}: approved` : `All ${needs.length} resources approved`}</span>
      </p>
    );
  }
  return open.map((need) => (
    <p key={need.id} className={`task-need is-${need.state}`}>
      {need.state === 'denied' ? <CircleX size={14} aria-hidden="true" /> : <Hourglass size={14} aria-hidden="true" />}
      <span>{need.state === 'denied' ? `Denied: ${need.title}` : `Waiting on ${need.waitingOn}: ${need.title}`}</span>
    </p>
  ));
}

/**
 * One card on the board. It can be dragged to another column with a mouse;
 * the "Move to" menu does the same thing for keyboards and touch screens.
 */
export default function TaskCard({ task, project, assignee, needs, canMove, isDragging, onOpen, onMove, onDragStart, onDragEnd }) {
  const priority = taskPriority(task.priority);
  const checked = task.checklist.filter((item) => item.done).length;

  // Clicking anywhere on the card opens it, except on its own controls. (The
  // title is a real button, so keyboards and screen readers have one too.)
  const handleClick = (e) => {
    if (!e.target.closest('button, select')) onOpen();
  };

  return (
    <li
      className={`card task-card${canMove ? ' can-move' : ''}${isDragging ? ' is-dragging' : ''}`}
      draggable={canMove}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', task.id);
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      onClick={handleClick}
    >
      {project && <span className="task-project">{project.name}</span>}
      <button type="button" id={`task-open-${task.id}`} className="task-title" onClick={onOpen}>{task.title}</button>

      <div className="task-facts">
        <Badge tone={priority.tone}><span className="sr-only">Priority: </span>{priority.label}</Badge>
        <DueDate task={task} />
        {task.checklist.length > 0 && (
          <span className="task-count">
            <CheckSquare size={14} aria-hidden="true" />
            <span className="sr-only">Checklist: </span>{checked}/{task.checklist.length}
          </span>
        )}
        {task.comments.length > 0 && (
          <span className="task-count">
            <MessageSquare size={14} aria-hidden="true" />
            {task.comments.length}<span className="sr-only"> {task.comments.length === 1 ? 'comment' : 'comments'}</span>
          </span>
        )}
      </div>

      <NeedsSummary needs={needs} />

      <div className="task-card-foot">
        {assignee ? (
          <span className="task-assignee"><Avatar name={assignee.name} size="small" /> {assignee.name}</span>
        ) : (
          <span className="task-assignee is-empty">Unassigned</span>
        )}
        {canMove && (
          <select
            id={`task-move-${task.id}`}
            className="task-move"
            aria-label={`Move “${task.title}” to`}
            value={task.status}
            onChange={(e) => onMove(e.target.value)}
          >
            {TASK_STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        )}
      </div>
    </li>
  );
}
