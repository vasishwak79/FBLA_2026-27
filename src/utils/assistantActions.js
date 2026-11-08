// What the assistant can do for someone, and the safety checks around it.
//
// The AI (server/assistantApi.js) only *suggests* an action, as a function
// call from data/assistantTools.js. This file turns that suggestion into a
// confirmation card: it looks up the real team and room, checks the person is
// allowed, and flags problems (a time in the past, a room already booked).
// Nothing is saved until the person presses Confirm, and then the same store
// actions as the regular forms are used, so approvals and notifications work
// exactly the same way.

import { nextId } from './id.js';
import { todayISO, toISODate, formatFriendlyDate, formatDateRange } from './date.js';
import { canManageTeamContent, teamRoleLabel } from './permissions.js';
import { getChainOfCommand, getCompanyAdmins, getTeamManagerIds } from './chainOfCommand.js';
import { termsFor } from './terms.js';

const LEAVE_LABELS = { vacation: 'Vacation', sick: 'Sick leave', personal: 'Personal' };
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_TEXT = 500;

// --- Small helpers ---------------------------------------------------------

const text = (value, max = MAX_TEXT) => String(value ?? '').trim().slice(0, max);

/** "9:00", "09:00" or "14:30:00" -> "09:00" / "14:30"; anything else -> ''. */
function cleanTime(value) {
  const match = String(value ?? '').trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return '';
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return '';
  return `${String(hours).padStart(2, '0')}:${match[2]}`;
}

function cleanDate(value) {
  const date = text(value, 10);
  if (!ISO_DATE.test(date)) return '';
  return Number.isNaN(new Date(`${date}T00:00:00`).getTime()) ? '' : date;
}

/** "14:30" -> "2:30 PM" in the person's own format. */
export function formatClock(time) {
  if (!time) return '';
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

const nameList = (users) => users.map((u) => u.name).join(' or ');
const withArticle = (word) => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;

function addDays(iso, days) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

// --- What the assistant knows about this person -----------------------------

/** The person's teams (with their role on each), their company's rooms, and today's date. */
export function actionContext(state, user) {
  const teams = state.memberships
    .filter((m) => m.userId === user.id)
    .map((m) => ({ team: state.teams.find((t) => t.id === m.teamId), role: m.role }))
    .filter((entry) => entry.team);
  const rooms = state.rooms.filter((r) => r.companyId === user.companyId);
  const terms = termsFor(state.companies.find((c) => c.id === user.companyId));
  return { state, user, teams, rooms, terms, today: todayISO() };
}

/** Which actions this person may ask for; the AI is only offered these. */
export function allowedActions(ctx) {
  if (!ctx.user.companyId) return []; // the platform owner has no company to act in
  const names = ['add_planner_item'];
  const leadsATeam = ctx.teams.some((entry) => canManageTeamContent(entry.role));
  if (ctx.teams.length > 0) names.push('request_resource');
  // Time off is a workplace feature; school clubs don't have it.
  if (ctx.teams.length > 0 && ctx.terms.kind !== 'school') names.push('request_time_off');
  if (ctx.user.role !== 'company_admin') names.push('ask_question');
  if (leadsATeam && ctx.rooms.length > 0) names.push('request_room');
  if (leadsATeam) names.push('add_team_event');
  return names;
}

/** Plain-text facts sent with each request, so the AI can use real ids and dates. */
export function workspaceFacts(ctx) {
  const { state, user, teams, rooms, today } = ctx;
  const weekday = new Date(`${today}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long' });
  const lines = [`TODAY: ${weekday} ${today}`];

  lines.push(ctx.terms.kind === 'school' ? "TEAMS, called clubs at this school (id | name | the user's role | advisor):" : "TEAMS (id | name | the user's role | manager):");
  if (teams.length === 0) lines.push('- none (the user is not on a team yet)');
  teams.forEach(({ team, role }) => {
    const leaders = getTeamManagerIds(state.memberships, team.id)
      .map((id) => state.users.find((u) => u.id === id)?.name)
      .filter(Boolean);
    const led = leaders.length ? ` | ${ctx.terms.leader}: ${leaders.join(', ')}` : '';
    lines.push(`- ${team.id} | ${team.name} | ${teamRoleLabel(role, ctx.terms)}${led}`);
  });

  lines.push('ROOMS (id | name | building | seats):');
  if (rooms.length === 0) lines.push('- none');
  rooms.forEach((r) => lines.push(`- ${r.id} | ${r.name} | ${r.building} | ${r.capacity}`));

  const until = addDays(today, 14);
  const bookings = state.roomBookings
    .filter((b) => b.companyId === user.companyId && b.status !== 'denied' && b.date >= today && b.date <= until)
    .slice(0, 20);
  lines.push('ROOM BOOKINGS IN THE NEXT TWO WEEKS (room | date | time | status):');
  if (bookings.length === 0) lines.push('- none');
  bookings.forEach((b) => {
    const room = rooms.find((r) => r.id === b.roomId);
    lines.push(`- ${room?.name || b.roomId} | ${b.date} | ${b.startTime}-${b.endTime} | ${b.status}`);
  });
  return lines.join('\n');
}

// --- Turning a suggestion into a checked, confirmable card -------------------

/** Find one of the person's teams by id, or by name if the AI used the name. */
function findMyTeam(ctx, value) {
  const key = text(value, 120).toLowerCase();
  return ctx.teams.find(({ team }) => team.id.toLowerCase() === key || team.name.toLowerCase() === key) || null;
}

function findRoom(ctx, value) {
  const key = text(value, 120).toLowerCase();
  return ctx.rooms.find((r) => r.id.toLowerCase() === key || r.name.toLowerCase() === key) || null;
}

function checkDate(date, label, errors, ctx, { pastIsError = true } = {}) {
  if (!date) {
    errors.push(`The ${label} is missing or isn't a real date.`);
    return;
  }
  if (date < ctx.today) {
    const message = `${formatFriendlyDate(date)} has already passed.`;
    if (pastIsError) errors.push(message);
    else return message;
  }
  return null;
}

function checkTimes(startTime, endTime, errors) {
  if (!startTime || !endTime) errors.push('A start and an end time are needed.');
  else if (endTime <= startTime) errors.push('The end time has to be after the start time.');
}

const PREPARE = {
  request_room(args, ctx) {
    const errors = [];
    const warnings = [];
    const room = findRoom(ctx, args.roomId);
    const membership = findMyTeam(ctx, args.teamId);
    const values = {
      roomId: room?.id,
      teamId: membership?.team.id,
      date: cleanDate(args.date),
      startTime: cleanTime(args.startTime),
      endTime: cleanTime(args.endTime),
      purpose: text(args.purpose, 200),
    };
    if (!room) errors.push("That room isn't one of your company's rooms.");
    if (!membership) errors.push(`Pick one of your ${ctx.terms.groups} for the booking.`);
    else if (!canManageTeamContent(membership.role)) errors.push(`Only managers and leads can book rooms for ${membership.team.name}.`);
    checkDate(values.date, 'date', errors, ctx);
    checkTimes(values.startTime, values.endTime, errors);
    if (!values.purpose) errors.push('Add a short purpose for the booking.');

    // Same room, same day, overlapping times, not denied: worth knowing before asking.
    if (room && values.date && values.startTime && values.endTime) {
      ctx.state.roomBookings
        .filter((b) => b.roomId === room.id && b.date === values.date && b.status !== 'denied'
          && b.startTime < values.endTime && values.startTime < b.endTime)
        .forEach((b) => warnings.push(`${room.name} already has ${withArticle(b.status)} booking from ${formatClock(b.startTime)} to ${formatClock(b.endTime)} that day.`));
    }

    const admins = getCompanyAdmins(ctx.state.users, ctx.user.companyId);
    return {
      title: 'Room request',
      confirmLabel: 'Send request',
      formLink: '/rooms',
      values,
      errors,
      warnings,
      fields: [
        ['Room', room ? `${room.name} (${room.building}, ${room.capacity} seats)` : text(args.roomId)],
        [ctx.terms.Group, membership?.team.name || text(args.teamId)],
        ['When', values.date ? `${formatFriendlyDate(values.date)}, ${formatClock(values.startTime)} – ${formatClock(values.endTime)}` : ''],
        ['Purpose', values.purpose],
      ],
      route: admins.length ? `Goes to ${nameList(admins)} (${ctx.terms.admin}) for approval.` : `Goes to your ${ctx.terms.admin} for approval.`,
    };
  },

  request_time_off(args, ctx) {
    const errors = [];
    const membership = findMyTeam(ctx, args.teamId);
    const type = LEAVE_LABELS[args.type] ? args.type : 'personal';
    const values = {
      teamId: membership?.team.id,
      startDate: cleanDate(args.startDate),
      endDate: cleanDate(args.endDate || args.startDate),
      type,
      note: text(args.note, 300),
    };
    if (!membership) errors.push('Pick one of your teams; time off goes on its calendar.');
    checkDate(values.startDate, 'first day off', errors, ctx);
    if (values.startDate && values.endDate && values.endDate < values.startDate) errors.push('The last day off is before the first.');

    // A manager can't approve their own time off, so theirs goes up to the company admin.
    const isManager = membership?.role === 'manager';
    values.approverRole = isManager ? 'admin' : 'manager';
    const approvers = isManager
      ? getCompanyAdmins(ctx.state.users, ctx.user.companyId)
      : getTeamManagerIds(ctx.state.memberships, values.teamId)
        .filter((id) => id !== ctx.user.id)
        .map((id) => ctx.state.users.find((u) => u.id === id))
        .filter(Boolean);

    return {
      title: 'Time-off request',
      confirmLabel: 'Send request',
      formLink: membership ? `/teams/${membership.team.id}?tab=calendar` : '/teams',
      values,
      errors,
      warnings: [],
      fields: [
        ['Dates', values.startDate ? formatDateRange(values.startDate, values.endDate || values.startDate) : ''],
        ['Type', LEAVE_LABELS[type]],
        ['Team calendar', membership?.team.name || text(args.teamId)],
        ['Note', values.note],
      ],
      route: approvers.length ? `Goes to ${nameList(approvers)} for approval.` : 'Goes to your manager for approval.',
    };
  },

  add_planner_item(args, ctx) {
    const errors = [];
    const warnings = [];
    const values = {
      title: text(args.title, 140),
      date: cleanDate(args.date),
      time: cleanTime(args.time),
      notes: text(args.notes, 300),
    };
    if (!values.title) errors.push('The planner item needs a title.');
    const past = checkDate(values.date, 'date', errors, ctx, { pastIsError: false });
    if (past) warnings.push(past);
    return {
      title: 'Planner item',
      confirmLabel: 'Add to planner',
      formLink: '/planner',
      values,
      errors,
      warnings,
      fields: [
        ['What', values.title],
        ['When', values.date ? `${formatFriendlyDate(values.date)}${values.time ? `, ${formatClock(values.time)}` : ''}` : ''],
        ['Notes', values.notes],
      ],
      route: 'Only you can see your planner.',
    };
  },

  request_resource(args, ctx) {
    const errors = [];
    const membership = findMyTeam(ctx, args.teamId);
    const quantity = Math.round(Number(args.quantity));
    const values = {
      teamId: membership?.team.id,
      item: text(args.item, 120),
      quantity: Number.isFinite(quantity) ? quantity : 0,
      reason: text(args.reason, 400),
    };
    if (!membership) errors.push(`Pick one of your ${ctx.terms.groups} for the request.`);
    if (!values.item) errors.push('Say what you need.');
    if (values.quantity < 1 || values.quantity > 99) errors.push('The quantity should be between 1 and 99.');
    if (!values.reason) errors.push('Add a reason, so your manager can decide.');

    const managers = getTeamManagerIds(ctx.state.memberships, values.teamId)
      .filter((id) => id !== ctx.user.id)
      .map((id) => ctx.state.users.find((u) => u.id === id))
      .filter(Boolean);
    return {
      title: 'Resource request',
      confirmLabel: 'Send request',
      formLink: membership ? `/teams/${membership.team.id}?tab=requests` : '/teams',
      values,
      errors,
      warnings: [],
      fields: [
        ['Item', values.item],
        ['Quantity', values.quantity > 0 ? String(values.quantity) : ''],
        [ctx.terms.Group, membership?.team.name || text(args.teamId)],
        ['Reason', values.reason],
      ],
      route: managers.length
        ? `Goes to ${nameList(managers)} first, then the ${ctx.terms.admin} for the final decision.`
        : `Goes to your ${ctx.terms.leader} first, then the ${ctx.terms.admin}.`,
    };
  },

  ask_question(args, ctx) {
    const errors = [];
    const companyWide = !args.teamId || text(args.teamId).toLowerCase() === 'company';
    const membership = companyWide ? null : findMyTeam(ctx, args.teamId);
    const teamId = membership?.team.id || null;
    const [first] = getChainOfCommand(ctx.state, ctx.user, teamId);
    const subject = text(args.subject, 120);
    const values = { teamId, subject, details: text(args.details, 1000) || subject, first };
    if (!subject) errors.push('The question is missing.');
    if (!first) errors.push("There's nobody above you to ask.");
    const recipient = first && ctx.state.users.find((u) => u.id === first.userId);
    return {
      title: 'Question',
      confirmLabel: 'Send question',
      formLink: '/questions?ask=1',
      values,
      errors,
      warnings: !companyWide && !membership ? [`You're not in that ${ctx.terms.group}, so this goes to the ${ctx.terms.admin} instead.`] : [],
      fields: [
        ['Question', subject],
        ['Details', values.details === subject ? '' : values.details],
        ['About', membership ? membership.team.name : `${ctx.terms.Workspace}-wide`],
      ],
      route: recipient ? `Goes to ${recipient.name}. They can answer it or refer it up the chain.` : '',
    };
  },

  add_team_event(args, ctx) {
    const errors = [];
    const membership = findMyTeam(ctx, args.teamId);
    const values = {
      teamId: membership?.team.id,
      title: text(args.title, 120),
      date: cleanDate(args.date),
      startTime: cleanTime(args.startTime),
      endTime: cleanTime(args.endTime),
      location: text(args.location, 120),
      description: text(args.description, 500),
    };
    if (!membership) errors.push(`Pick one of your ${ctx.terms.groups} for the event.`);
    else if (!canManageTeamContent(membership.role)) errors.push(`Only managers and leads can add events to ${membership.team.name}.`);
    if (!values.title) errors.push('The event needs a title.');
    checkDate(values.date, 'date', errors, ctx);
    checkTimes(values.startTime, values.endTime, errors);
    return {
      title: 'Team event',
      confirmLabel: 'Add event',
      formLink: membership ? `/teams/${membership.team.id}?tab=calendar` : '/teams',
      values,
      errors,
      warnings: [],
      fields: [
        ['Event', values.title],
        [ctx.terms.Group, membership?.team.name || text(args.teamId)],
        ['When', values.date ? `${formatFriendlyDate(values.date)}, ${formatClock(values.startTime)} – ${formatClock(values.endTime)}` : ''],
        ['Where', values.location],
        ['Details', values.description],
      ],
      route: membership ? `Everyone on ${membership.team.name} will see it and get a notification.` : '',
    };
  },
};

/**
 * Checks a suggested action against the app's data and rules.
 * Returns { name, args, title, fields: [[label, value]], route, errors, warnings, values, confirmLabel, formLink },
 * or null for an action this app doesn't know.
 */
export function prepareAction(name, args, ctx) {
  const prepare = PREPARE[name];
  if (!prepare || !allowedActions(ctx).includes(name)) return null;
  const prepared = prepare(args && typeof args === 'object' ? args : {}, ctx);
  return { ...prepared, name, args, fields: prepared.fields.filter(([, value]) => value) };
}

/** A one-paragraph summary of a card, kept in the conversation so the AI remembers it. */
export function describePrepared(prepared) {
  const details = prepared.fields.map(([label, value]) => `${label}: ${value}`).join('; ');
  return `I prepared a ${prepared.title.toLowerCase()} for the user to confirm (${details}).`;
}

/**
 * Carries out a confirmed action with the same store actions the forms use.
 * Returns { message, link } for the toast and the card's "View it" link.
 */
export function performAction(prepared, ctx, dispatch) {
  const { user } = ctx;
  const v = prepared.values;
  switch (prepared.name) {
    case 'request_room':
      dispatch({
        type: 'SUBMIT_ROOM_BOOKING',
        companyId: user.companyId,
        requestedBy: user.id,
        teamId: v.teamId,
        roomId: v.roomId,
        date: v.date,
        startTime: v.startTime,
        endTime: v.endTime,
        purpose: v.purpose,
      });
      return { message: `Room request sent to your ${ctx.terms.admin}.`, link: '/rooms' };
    case 'request_time_off':
      dispatch({
        type: 'SUBMIT_LEAVE',
        leave: {
          startDate: v.startDate,
          endDate: v.endDate || v.startDate,
          type: v.type,
          note: v.note,
          companyId: user.companyId,
          teamId: v.teamId,
          userId: user.id,
          approverRole: v.approverRole,
        },
      });
      return { message: 'Time-off request sent.', link: `/teams/${v.teamId}?tab=timeoff` };
    case 'add_planner_item':
      dispatch({ type: 'ADD_PLANNER_ITEM', item: { title: v.title, date: v.date, time: v.time, notes: v.notes, userId: user.id } });
      return { message: 'Added to your planner.', link: '/planner' };
    case 'request_resource':
      dispatch({
        type: 'SUBMIT_RESOURCE_REQUEST',
        companyId: user.companyId,
        teamId: v.teamId,
        requestedBy: user.id,
        item: v.item,
        quantity: v.quantity,
        reason: v.reason,
      });
      return { message: 'Resource request sent to your manager.', link: `/teams/${v.teamId}?tab=requests` };
    case 'ask_question': {
      const id = nextId('question');
      dispatch({
        type: 'ASK_QUESTION',
        question: {
          id,
          companyId: user.companyId,
          teamId: v.teamId,
          askedBy: user.id,
          subject: v.subject,
          text: v.details,
          assignedTo: v.first.userId,
          level: v.first.level,
        },
      });
      return { message: 'Question sent.', link: `/questions/${id}` };
    }
    case 'add_team_event':
      dispatch({
        type: 'ADD_EVENT',
        event: {
          teamId: v.teamId,
          title: v.title,
          date: v.date,
          startTime: v.startTime,
          endTime: v.endTime,
          location: v.location,
          description: v.description,
          createdBy: user.id,
        },
      });
      return { message: 'Event added to the team calendar.', link: `/teams/${v.teamId}?tab=calendar` };
    default:
      return { message: '', link: null };
  }
}
