// Works out WHAT a person should be reminded about and words the email.
// Pure functions only — sending lives in utils/emailService.js and the React
// wiring in hooks/useReminders.js.

import { todayISO, toISODate, formatFriendlyDate, formatTimeRange } from './date.js';
import { getUserMemberships } from './permissions.js';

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
    leadDays: Number.isInteger(user.reminderLeadDays) ? user.reminderLeadDays : 1,
  };
}

function addDays(iso, days) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return toISODate(d);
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

const SIGN_OFF = '— Company Hub\nYou are getting this because email reminders are turned on in your Company Hub settings.';

export function buildDigestEmail(user, items) {
  const firstName = user.name.split(' ')[0];
  const count = items.length === 1 ? '1 thing' : `${items.length} things`;
  return {
    subject: `Company Hub reminder: ${count} coming up`,
    body: [
      `Hi ${firstName},`,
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
  const firstName = user.name.split(' ')[0];
  return {
    subject: `Reminder: ${item.title} — ${formatFriendlyDate(item.date)}`,
    body: [
      `Hi ${firstName},`,
      '',
      'You asked for a reminder about:',
      '',
      `• ${describeItem(item)}`,
      ...(item.detail ? ['', item.detail] : []),
      '',
      '— Company Hub',
    ].join('\n'),
  };
}

export function buildTestEmail(user) {
  return {
    subject: 'Company Hub test email',
    body: `Hi ${user.name.split(' ')[0]},\n\nThis is a test from your Company Hub settings. If you can read it, email reminders are working.\n\n— Company Hub`,
  };
}

/** One sentence for a toast, given what sendEmail reported. */
export function describeEmailResult(result) {
  if (result.status === 'sent') return `Email sent to ${result.toEmail}.`;
  if (result.status === 'preview') return 'Email saved as a preview in Settings — no email service is connected yet.';
  return `Email not sent: ${result.error}`;
}
