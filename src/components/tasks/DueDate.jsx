import React from 'react';
import { CalendarDays } from 'lucide-react';
import { formatFriendlyDate } from '../../utils/date.js';
import { isTaskOverdue } from '../../utils/tasks.js';

/** A task's due date; says "Overdue" in words as well as in red. Nothing if it has no date. */
export default function DueDate({ task }) {
  if (!task.dueDate) return null;
  const overdue = isTaskOverdue(task);
  return (
    <span className={`task-due${overdue ? ' is-overdue' : ''}`}>
      <CalendarDays size={14} aria-hidden="true" />
      {overdue ? 'Overdue: ' : <span className="sr-only">Due </span>}
      {formatFriendlyDate(task.dueDate)}
    </span>
  );
}
