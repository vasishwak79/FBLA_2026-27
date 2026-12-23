// The rules behind the task boards: columns, who can move what, sorting, and
// how a task connects to the resources it needs. Plain functions, no React.
//
// A task belongs to one team (or club) and, optionally, to one of that team's
// projects. `task.needs` lists the requests made for it as { type, id }:
// 'resource' points into state.resourceRequests, 'room' into
// state.roomBookings. The request itself keeps its status in one place, so a
// card is always up to date with the approval chain.

import { getTeamManagerIds } from './chainOfCommand.js';
import { formatClock, formatFriendlyDate, todayISO } from './date.js';
import { nameOf } from './people.js';
import { termsForTeam } from './terms.js';

/** The board's columns, left to right. */
export const TASK_STATUSES = [
  { key: 'todo', label: 'To do' },
  { key: 'doing', label: 'In progress' },
  { key: 'review', label: 'Review' },
  { key: 'done', label: 'Done' },
];

/** Most urgent first; `tone` is the Badge color. */
export const TASK_PRIORITIES = [
  { key: 'high', label: 'High', tone: 'danger' },
  { key: 'medium', label: 'Medium', tone: 'warning' },
  { key: 'low', label: 'Low', tone: 'neutral' },
];

export const taskStatusLabel = (status) => TASK_STATUSES.find((s) => s.key === status)?.label || status;
export const taskPriority = (priority) => TASK_PRIORITIES.find((p) => p.key === priority) || TASK_PRIORITIES[1];

/** Opens the task on its team's board. */
export const taskLink = (task) => `/teams/${task.teamId}?tab=tasks&task=${task.id}`;

export function isTaskOverdue(task, today = todayISO()) {
  return task.status !== 'done' && !!task.dueDate && task.dueDate < today;
}

/** Managers and leads can work on any task; members on the ones assigned to them. */
export function canWorkOnTask(task, user, canManage) {
  return canManage || task.assigneeId === user.id;
}

/** Soonest due date first (no date goes last), then the most urgent. */
export function compareTasks(a, b) {
  if (a.dueDate !== b.dueDate) {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return a.dueDate < b.dueDate ? -1 : 1;
  }
  const rank = (task) => TASK_PRIORITIES.indexOf(taskPriority(task.priority));
  return rank(a) - rank(b);
}

/** One column's tasks in order; Done shows the most recently finished first. */
export function tasksInColumn(tasks, status) {
  const column = tasks.filter((t) => t.status === status);
  if (status !== 'done') return column.sort(compareTasks);
  return column.sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || ''));
}

/** How far along a project is: { done, total, percent }. */
export function projectProgress(tasks, projectId) {
  const mine = tasks.filter((t) => t.projectId === projectId);
  const done = mine.filter((t) => t.status === 'done').length;
  return { done, total: mine.length, percent: mine.length ? Math.round((done / mine.length) * 100) : 0 };
}

/** This person's unfinished tasks, across every team they're on, in due order. */
export function getMyOpenTasks(state, userId) {
  const myTeams = new Set(state.memberships.filter((m) => m.userId === userId).map((m) => m.teamId));
  return state.tasks
    .filter((t) => t.assigneeId === userId && t.status !== 'done' && myTeams.has(t.teamId))
    .sort(compareTasks);
}

/**
 * The equipment and rooms requested for a task, with where each one stands:
 * { type, id, title, state: 'waiting' | 'ready' | 'denied', waitingOn, link }.
 * A booking that was canceled is gone from the data, so it drops off the list.
 */
export function getTaskNeeds(state, task) {
  const terms = termsForTeam(state, task.teamId);
  const admin = `the ${terms.admin}`;
  const stateOf = (status) => ({ approved: 'ready', denied: 'denied' }[status] || 'waiting');

  return (task.needs || []).map(({ type, id }) => {
    if (type === 'room') {
      const booking = state.roomBookings.find((b) => b.id === id);
      if (!booking) return null;
      const room = state.rooms.find((r) => r.id === booking.roomId)?.name || 'A room';
      return {
        type,
        id,
        title: `${room}, ${formatFriendlyDate(booking.date)}, ${formatClock(booking.startTime)} – ${formatClock(booking.endTime)}`,
        state: stateOf(booking.status),
        waitingOn: booking.status === 'pending' ? admin : '',
        link: '/rooms',
      };
    }
    const request = state.resourceRequests.find((r) => r.id === id);
    if (!request) return null;
    const leaders = getTeamManagerIds(state.memberships, task.teamId).map((userId) => nameOf(state, userId));
    const waitingOn = {
      pending_manager: leaders.join(' or ') || `the ${terms.leader}`,
      pending_admin: admin,
    }[request.status] || '';
    return {
      type,
      id,
      title: `${request.item}${request.quantity > 1 ? ` × ${request.quantity}` : ''}`,
      state: stateOf(request.status),
      waitingOn,
      link: `/teams/${task.teamId}?tab=requests`,
    };
  }).filter(Boolean);
}
