// Works out WHAT a person should be reminded about and words the email.
// Pure functions only — sending lives in utils/emailService.js and the React
// wiring in hooks/useReminders.js.

import { todayISO, addDays, formatFriendlyDate, formatTimeRange } from './date.js';
import { firstName } from './people.js';
import { getUserMemberships } from './permissions.js';
import { getMyOpenTasks } from './tasks.js';
import { getMyLoans } from './equipment.js';

export const LEAD_OPTIONS = [
  { value: 0, label: 'On the day itself' },
  { value: 1, label: '1 day ahead' },
  { value: 3, label: '3 days ahead' },
  { value: 7, label: '1 week ahead' },
];

const LEAVE_LABELS = { vacation: 'Vacation', sick: 'Sick leave', personal: 'Personal' };

/** A user's reminder settings, with defaults for accounts that never opened Settings. */
export function getReminderPrefs(user) {
  return {
    enabled: Boolean(user.remindersEnabled),
    email: user.reminderEmail || user.email,
    notify: Boolean(user.emailNotifications),
    leadDays: Number.isInteger(user.reminderLeadDays) ? user.reminderLeadDays : 1,
  };
}

/** Planner item -> the common "reminder item" shape. The key changes if the date does, so a moved item reminds again. */
export function plannerToReminder(item) {
  return {
    key: `plan:${item.id}:${item.date}`,
    date: item.date,
    time: item.time || '',
    title: item.title,
    context: 'My Planner',
    detail: item.notes || '',
  };
}

export function eventToReminder(event, team) {
  return {
    key: `event:${event.id}:${event.date}`,
    date: event.date,
    time: formatTimeRange(event.startTime, event.endTime),
    title: event.title,
    context: [team?.name, event.location].filter(Boolean).join(', '),
    detail: event.description || '',
  };
}

function taskToReminder(task, team) {
  return {
    key: `task:${task.id}:${task.dueDate}`,
    date: task.dueDate,
    time: '',
    title: `Task due: ${task.title}`,
    context: team?.name || '',
    detail: task.description || '',
  };
}

function loanToReminder(item, team) {
  return {
    key: `loan:${item.id}:${item.loan.dueOn}`,
    date: item.loan.dueOn,
    time: '',
    title: `Return ${item.name}`,
    context: team?.name || '',
    detail: item.location ? `It's kept in: ${item.location}` : '',
  };
}

function leaveToReminder(leave) {
  return {
    key: `leave:${leave.id}:${leave.startDate}`,
    date: leave.startDate,
    time: '',
    title: `Your time off starts (${LEAVE_LABELS[leave.type] || 'Time off'})`,
    context: leave.endDate !== leave.startDate ? `through ${formatFriendlyDate(leave.endDate)}` : '',
    detail: '',
  };
}

/** Everything on this person's plate from today through `leadDays` from now, soonest first. */
export function collectUpcoming(state, user, leadDays, today = todayISO()) {
  const until = addDays(today, leadDays);
  const inWindow = (iso) => iso >= today && iso <= until;
  const myTeamIds = getUserMemberships(state.memberships, user.id).map((m) => m.teamId);

  const items = [
    ...state.plannerItems
      .filter((p) => p.userId === user.id && !p.done && inWindow(p.date))
      .map(plannerToReminder),
    ...state.events
      .filter((e) => myTeamIds.includes(e.teamId) && inWindow(e.date))
      .map((e) => eventToReminder(e, state.teams.find((t) => t.id === e.teamId))),
    ...getMyOpenTasks(state, user.id)
      .filter((t) => t.dueDate && inWindow(t.dueDate))
      .map((t) => taskToReminder(t, state.teams.find((team) => team.id === t.teamId))),
    ...getMyLoans(state, user.id)
      .filter((item) => inWindow(item.loan.dueOn))
      .map((item) => loanToReminder(item, state.teams.find((team) => team.id === item.teamId))),
    ...state.leaveRequests
      .filter((l) => l.userId === user.id && l.status === 'approved' && inWindow(l.startDate))
      .map(leaveToReminder),
  ];

  return items.sort((a, b) => (a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)));
}

/** Upcoming items this person has NOT already been emailed about. */
export function findDueReminders(state, user) {
  const { leadDays } = getReminderPrefs(user);
  const alreadySent = new Set(
    state.emailLog
      .filter((entry) => entry.userId === user.id && entry.status !== 'failed')
      .flatMap((entry) => entry.refKeys || [])
  );
  return collectUpcoming(state, user, leadDays).filter((item) => !alreadySent.has(item.key));
}

function describeItem(item) {
  const when = item.time ? `${formatFriendlyDate(item.date)}, ${item.time}` : formatFriendlyDate(item.date);
  const where = item.context ? ` (${item.context})` : '';
  return `${when} — ${item.title}${where}`;
}

const SIGN_OFF = '— Commons\nYou are getting this because email reminders are turned on in your Commons settings.';

export function buildDigestEmail(user, items) {
  const count = items.length === 1 ? '1 thing' : `${items.length} things`;
  return {
    subject: `Commons reminder: ${count} coming up`,
    body: [
      `Hi ${firstName(user.name)},`,
      '',
      "Here is what's coming up for you:",
      '',
      ...items.map((item) => `• ${describeItem(item)}`),
      '',
      SIGN_OFF,
    ].join('\n'),
  };
}

export function buildSingleReminderEmail(user, item) {
  return {
    subject: `Reminder: ${item.title} — ${formatFriendlyDate(item.date)}`,
    body: [
      `Hi ${firstName(user.name)},`,
      '',
      'You asked for a reminder about:',
      '',
      `• ${describeItem(item)}`,
      ...(item.detail ? ['', item.detail] : []),
      '',
      '— Commons',
    ].join('\n'),
  };
}

export function buildTestEmail(user) {
  return {
    subject: 'Commons test email',
    body: `Hi ${firstName(user.name)},\n\nThis is a test from your Commons settings. If you can read it, email reminders are working.\n\n— Commons`,
  };
}

/** One sentence for a toast, given what sendEmail reported. */
export function describeEmailResult(result) {
  if (result.status === 'sent') return `Email sent to ${result.toEmail}.`;
  if (result.status === 'preview') return 'Email saved as a preview in Settings — no email service is connected yet.';
  return `Email not sent: ${result.error}`;
}
