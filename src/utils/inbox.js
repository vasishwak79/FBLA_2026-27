// What's waiting for someone, gathered in one place so the assistant can
// answer "do I have any messages?" or "any pending requests?":
//  - unread chat messages (utils/chatReads.js) and unread notifications;
//  - requests and questions waiting for them to decide or answer;
//  - their own requests nobody has decided yet, and the latest decisions;
//  - at a company, the unfinished team tasks assigned to them;
//  - at a school, their clubs' open polls and equipment.
// Each list follows the same rules as the page where that thing is handled
// (the team tabs, Admin, Questions), so the answers match the app's badges.
//
// getInbox() returns plain data. inboxFacts() writes it out for the AI (it is
// sent with each question; see utils/assistantActions.js), and
// utils/offlineAssistant.js answers from it when the AI is unavailable.

import { unreadChats } from './chatReads.js';
import { isWaitingOn } from './questions.js';
import { getCompanyAdmins, getTeamManagerIds } from './chainOfCommand.js';
import { isCompanyAdmin, isSuperAdmin } from './permissions.js';
import { formatClock, formatDateRange, formatDateTime, formatFriendlyDate } from './date.js';
import { nameOf } from './people.js';
import { termsFor } from './terms.js';
import { getMyOpenTasks, getTaskNeeds, isTaskOverdue, taskLink, taskPriority, taskStatusLabel } from './tasks.js';
import { getMyOpenPolls, pollLink } from './polls.js';
import { equipmentLink, equipmentStatus, isAvailable, isLate } from './equipment.js';

// How much of each list is written out for the AI. The totals are always exact.
const SHOW = { chats: 6, messagesPerChat: 3, notifications: 5, waiting: 12, pending: 10, decided: 5, tasks: 12, polls: 6, equipment: 20 };

const timeOf = (value) => Date.parse(value || '') || 0;
const newestFirst = (a, b) => timeOf(b.createdAt) - timeOf(a.createdAt);
const capitalize = (word = '') => word.charAt(0).toUpperCase() + word.slice(1);
const isDecided = (status) => status === 'approved' || status === 'denied';

/** "1 chat", "3 chats". */
export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** Text squeezed onto one line, so a quoted message can't break up the list it's in. */
export function oneLine(value, max = 160) {
  const flat = String(value ?? '').replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

/** Names, places, and wording shared by the lists below. */
function describer(state, user) {
  const terms = termsFor(state.companies.find((c) => c.id === user.companyId));
  const teamName = (teamId) => state.teams.find((t) => t.id === teamId)?.name || `a ${terms.group}`;
  const others = (ids) => ids.filter((id) => id !== user.id).map((id) => nameOf(state, id));
  const admins = () => {
    const names = others(getCompanyAdmins(state.users, user.companyId).map((u) => u.id));
    return names.length ? `the ${terms.admin} (${names.join(' or ')})` : `the ${terms.admin}`;
  };
  const leaders = (teamId) => {
    const names = others(getTeamManagerIds(state.memberships, teamId));
    return names.length ? names.join(' or ') : `the ${terms.leader} of ${teamName(teamId)}`;
  };
  const tabNames = { members: 'Members', timeoff: 'Time Off', requests: terms.kind === 'school' ? 'Requests' : 'Resource Requests' };
  return {
    terms,
    teamName,
    admins,
    leaders,
    name: (userId) => nameOf(state, userId),
    requestWord: terms.kind === 'school' ? 'Request' : 'Resource request',
    teamTab: (teamId, tab) => ({ label: `${teamName(teamId)} → ${tabNames[tab]} tab`, to: `/teams/${teamId}?tab=${tab}` }),
    adminPage: (path, label) => ({ label: `Admin → ${label}`, to: `/admin/${path}` }),
    booking: (b) => {
      const room = state.rooms.find((r) => r.id === b.roomId)?.name || 'A room';
      return `${room}, ${formatFriendlyDate(b.date)}, ${formatClock(b.startTime)} – ${formatClock(b.endTime)}, for ${teamName(b.teamId)} (“${oneLine(b.purpose, 80)}”)`;
    },
    resource: (r) => `${oneLine(r.item, 80)} × ${r.quantity} for ${teamName(r.teamId)}`,
    timeOff: (l) => `${capitalize(l.type)}, ${formatDateRange(l.startDate, l.endDate)}`,
  };
}

/** Requests and questions waiting for this person to decide or answer. */
function waitingOnMe(state, user, d) {
  if (isSuperAdmin(user)) {
    return state.users
      .filter((u) => u.role === 'company_admin' && u.status === 'pending' && u.proposedCompany)
      .map((u) => ({
        what: 'New school or organization',
        who: u.name,
        detail: oneLine(u.proposedCompany.name, 80),
        place: { label: 'Requests', to: '/super/requests' },
      }));
  }

  const items = [];
  const add = (list, build) => list.forEach((entry) => items.push(build(entry)));
  const managed = state.memberships.filter((m) => m.userId === user.id && m.role === 'manager').map((m) => m.teamId);
  const notMine = (userId) => userId !== user.id;

  // As a team's manager (the same checks as the team's Members, Requests, and Time Off tabs).
  add(state.teamJoinRequests.filter((r) => managed.includes(r.teamId) && r.status === 'pending' && notMine(r.userId)),
    (r) => ({ what: `${d.terms.Group} application`, who: d.name(r.userId), detail: `wants to join ${d.teamName(r.teamId)}`, place: d.teamTab(r.teamId, 'members') }));
  add(state.resourceRequests.filter((r) => managed.includes(r.teamId) && r.status === 'pending_manager' && notMine(r.requestedBy)),
    (r) => ({ what: d.requestWord, who: d.name(r.requestedBy), detail: d.resource(r), place: d.teamTab(r.teamId, 'requests') }));
  add(state.leaveRequests.filter((l) => managed.includes(l.teamId) && l.status === 'pending' && l.approverRole === 'manager' && notMine(l.userId)),
    (l) => ({ what: 'Time-off request', who: d.name(l.userId), detail: d.timeOff(l), place: d.teamTab(l.teamId, 'timeoff') }));

  // As the company or school admin (the same counts as the Admin badge).
  if (isCompanyAdmin(user)) {
    const ours = (entry) => entry.companyId === user.companyId;
    add(state.users.filter((u) => ours(u) && u.status === 'pending'),
      (u) => ({ what: 'Account approval', who: u.name, detail: oneLine(u.title, 80) || 'new account', place: d.adminPage('accounts', 'Accounts') }));
    add(state.teamRequests.filter((r) => ours(r) && r.status === 'pending'),
      (r) => ({ what: `New ${d.terms.group} request`, who: d.name(r.proposedBy), detail: `“${oneLine(r.name, 80)}”`, place: d.adminPage('teams', d.terms.Groups) }));
    add(state.resourceRequests.filter((r) => ours(r) && r.status === 'pending_admin'),
      (r) => ({ what: `${d.requestWord} (final decision)`, who: d.name(r.requestedBy), detail: d.resource(r), place: d.adminPage('requests', 'Resource requests') }));
    add(state.roomBookings.filter((b) => ours(b) && b.status === 'pending'),
      (b) => ({ what: 'Room booking', who: d.name(b.requestedBy), detail: d.booking(b), place: d.adminPage('rooms', 'Rooms') }));
    add(state.leaveRequests.filter((l) => ours(l) && l.status === 'pending' && l.approverRole === 'admin'),
      (l) => ({ what: `Time-off request from a ${d.terms.leader}`, who: d.name(l.userId), detail: d.timeOff(l), place: d.adminPage('timeoff', 'Time off') }));
  }

  add(state.questions.filter((q) => isWaitingOn(q, user)),
    (q) => ({ what: 'Question', who: d.name(q.askedBy), detail: `“${oneLine(q.subject, 100)}”`, place: { label: 'Questions → Sent to me', to: `/questions/${q.id}` } }));
  return items;
}

/** This person's own requests that nobody has decided yet, newest first. */
function myPending(state, user, d) {
  const items = [];
  const add = (list, build) => list.forEach((entry) => items.push({ ...build(entry), createdAt: entry.createdAt }));
  const mine = (userId) => userId === user.id;

  add(state.roomBookings.filter((b) => mine(b.requestedBy) && b.status === 'pending'),
    (b) => ({ what: 'Room booking', detail: d.booking(b), waitingOn: d.admins(), place: { label: 'Rooms', to: '/rooms' } }));
  add(state.resourceRequests.filter((r) => mine(r.requestedBy) && (r.status === 'pending_manager' || r.status === 'pending_admin')),
    (r) => ({
      what: d.requestWord,
      detail: d.resource(r),
      waitingOn: r.status === 'pending_manager' ? `${d.leaders(r.teamId)} first, then ${d.admins()}` : `${d.admins()}, for the final decision`,
      place: d.teamTab(r.teamId, 'requests'),
    }));
  add(state.leaveRequests.filter((l) => mine(l.userId) && l.status === 'pending'),
    (l) => ({ what: 'Time-off request', detail: d.timeOff(l), waitingOn: l.approverRole === 'admin' ? d.admins() : d.leaders(l.teamId), place: d.teamTab(l.teamId, 'timeoff') }));
  add(state.teamJoinRequests.filter((r) => mine(r.userId) && r.status === 'pending'),
    (r) => ({ what: `${d.terms.Group} application`, detail: `to join ${d.teamName(r.teamId)}`, waitingOn: d.leaders(r.teamId), place: { label: d.terms.Groups, to: '/teams' } }));
  add(state.teamRequests.filter((r) => mine(r.proposedBy) && r.status === 'pending'),
    (r) => ({ what: `New ${d.terms.group} request`, detail: `“${oneLine(r.name, 80)}”`, waitingOn: d.admins(), place: { label: d.terms.Groups, to: '/teams' } }));
  add(state.questions.filter((q) => mine(q.askedBy) && q.status === 'open'),
    (q) => ({
      what: 'Question',
      detail: `“${oneLine(q.subject, 100)}”`,
      waitingOn: q.level === 'admin' ? d.admins() : d.name(q.assignedTo),
      place: { label: 'Questions → Asked by me', to: `/questions/${q.id}` },
    }));
  return items.sort(newestFirst);
}

/** The latest decisions on this person's requests (and answers to their questions), newest request first. */
function myDecided(state, user, d) {
  const items = [];
  const add = (list, build) => list.forEach((entry) => items.push({ ...build(entry), createdAt: entry.createdAt }));
  const mine = (userId) => userId === user.id;

  add(state.roomBookings.filter((b) => mine(b.requestedBy) && isDecided(b.status)),
    (b) => ({ what: 'Room booking', detail: d.booking(b), result: b.status }));
  add(state.resourceRequests.filter((r) => mine(r.requestedBy) && isDecided(r.status)),
    (r) => ({ what: d.requestWord, detail: d.resource(r), result: r.status }));
  add(state.leaveRequests.filter((l) => mine(l.userId) && isDecided(l.status)),
    (l) => ({ what: 'Time-off request', detail: d.timeOff(l), result: l.status }));
  add(state.teamJoinRequests.filter((r) => mine(r.userId) && isDecided(r.status)),
    (r) => ({ what: `${d.terms.Group} application`, detail: `to join ${d.teamName(r.teamId)}`, result: r.status }));
  add(state.teamRequests.filter((r) => mine(r.proposedBy) && isDecided(r.status)),
    (r) => ({ what: `New ${d.terms.group} request`, detail: `“${oneLine(r.name, 80)}”`, result: r.status }));
  add(state.questions.filter((q) => mine(q.askedBy) && q.status === 'answered'),
    (q) => {
      const answer = q.thread.filter((entry) => entry.kind === 'answer').pop();
      return { what: 'Question', detail: `“${oneLine(q.subject, 100)}”`, result: answer ? `answered by ${d.name(answer.by)}` : 'answered' };
    });
  return items.sort(newestFirst).slice(0, SHOW.decided);
}

/** Unfinished tasks assigned to this person, soonest due first. */
function myTasks(state, user, d) {
  return getMyOpenTasks(state, user.id).map((task) => ({
    title: oneLine(task.title, 100),
    team: d.teamName(task.teamId),
    status: taskStatusLabel(task.status),
    priority: taskPriority(task.priority).label.toLowerCase(),
    dueDate: task.dueDate,
    overdue: isTaskOverdue(task),
    waitingFor: getTaskNeeds(state, task)
      .filter((need) => need.state === 'waiting')
      .map((need) => `${oneLine(need.title, 80)} (with ${need.waitingOn})`),
    place: { label: `${d.teamName(task.teamId)} → Tasks tab`, to: taskLink(task) },
  }));
}

/** Open polls in this person's clubs that they haven't voted in. */
function pollsToAnswer(state, user, d) {
  return getMyOpenPolls(state, user.id).map((poll) => ({
    question: oneLine(poll.question, 120),
    club: d.teamName(poll.teamId),
    choices: poll.options.map((o) => oneLine(o.text, 60)),
    closesOn: poll.closesOn,
    place: { label: `${d.teamName(poll.teamId)} → Polls tab`, to: pollLink(poll) },
  }));
}

/** Everything this person's clubs own, and where each thing is. */
function clubEquipment(state, user, d) {
  const mine = new Set(state.memberships.filter((m) => m.userId === user.id).map((m) => m.teamId));
  return state.equipment.filter((item) => mine.has(item.teamId)).map((item) => ({
    name: oneLine(item.name, 60),
    club: d.teamName(item.teamId),
    location: oneLine(item.location, 80),
    notes: oneLine(item.notes, 120),
    status: equipmentStatus(item).label.toLowerCase(),
    available: isAvailable(item),
    isMine: item.loan?.userId === user.id,
    borrower: item.loan ? d.name(item.loan.userId) : '',
    dueOn: item.loan?.dueOn || '',
    late: isLate(item),
    place: { label: `${d.teamName(item.teamId)} → Equipment tab`, to: equipmentLink(item) },
  }));
}

/**
 * Everything waiting for this person:
 * { canChat, chatsJoined, chats: [{ group: { id, name }, messages: [{ from, text, createdAt }] }],
 *   messageCount, notifications, waitingOnMe, myPending, myDecided, myTasks,
 *   isSchool, pollsToAnswer, equipment }. Tasks are for companies, polls and equipment for schools.
 * Each request item is { what, who?, detail, waitingOn?, result?, place: { label, to } }.
 */
export function getInbox(state, user) {
  const d = describer(state, user);
  // The platform owner has no company, so no chats.
  const canChat = !!user.companyId;
  const chats = canChat
    ? unreadChats(state, user).map(({ group, messages }) => ({
      group: { id: group.id, name: group.name },
      messages: messages.map((m) => ({ from: d.name(m.senderId), text: m.text, createdAt: m.createdAt })),
    }))
    : [];
  return {
    canChat,
    chatsJoined: canChat ? state.chatGroups.filter((g) => g.companyId === user.companyId && g.memberIds.includes(user.id)).length : 0,
    chats,
    messageCount: chats.reduce((sum, chat) => sum + chat.messages.length, 0),
    notifications: state.notifications.filter((n) => n.userId === user.id && !n.read).sort(newestFirst),
    waitingOnMe: waitingOnMe(state, user, d),
    myPending: myPending(state, user, d),
    myDecided: myDecided(state, user, d),
    myTasks: myTasks(state, user, d),
    isSchool: d.terms.kind === 'school',
    pollsToAnswer: pollsToAnswer(state, user, d),
    equipment: clubEquipment(state, user, d),
  };
}

/** The inbox written out as plain-text facts for the AI. */
export function inboxFacts(inbox) {
  const lines = [];
  const list = (items, limit, write, what) => {
    items.slice(0, limit).forEach((item) => lines.push(write(item)));
    if (items.length > limit) lines.push(`- (and ${items.length - limit} more ${what} not listed)`);
  };

  const { chats, messageCount, chatsJoined } = inbox;
  if (chatsJoined === 0) lines.push('UNREAD CHAT MESSAGES: none (the user is not in any chats)');
  else if (messageCount === 0) lines.push('UNREAD CHAT MESSAGES: none (the user has read every chat)');
  else lines.push(`UNREAD CHAT MESSAGES: ${messageCount} in ${plural(chats.length, 'chat')}, most recent chat first (sender, when, message):`);
  chats.slice(0, SHOW.chats).forEach(({ group, messages }) => {
    const latest = messages.slice(-SHOW.messagesPerChat);
    lines.push(`- ${group.name}: ${messages.length} unread`);
    if (messages.length > latest.length) lines.push(`  (${messages.length - latest.length} earlier unread not shown)`);
    latest.forEach((m) => lines.push(`  ${m.from}, ${formatDateTime(m.createdAt)}: “${oneLine(m.text)}”`));
  });
  if (chats.length > SHOW.chats) lines.push(`- (and ${chats.length - SHOW.chats} more chats with unread messages)`);

  const { notifications, waitingOnMe: waiting, myPending: pending, myDecided: decided } = inbox;
  lines.push(notifications.length === 0 ? 'UNREAD NOTIFICATIONS: none' : `UNREAD NOTIFICATIONS: ${notifications.length}, newest first:`);
  list(notifications, SHOW.notifications,
    (n) => `- ${formatDateTime(n.createdAt)}: ${oneLine(n.title, 120)}${n.body ? ` — ${oneLine(n.body, 140)}` : ''}`, 'unread notifications');

  lines.push(waiting.length === 0
    ? 'WAITING FOR THE USER TO DECIDE OR ANSWER: none'
    : `WAITING FOR THE USER TO DECIDE OR ANSWER: ${waiting.length} (what | from | details | where to handle it):`);
  list(waiting, SHOW.waiting, (i) => `- ${i.what} | ${i.who} | ${i.detail} | ${i.place.label}`, 'items');

  lines.push(pending.length === 0
    ? "THE USER'S OWN REQUESTS STILL PENDING: none"
    : `THE USER'S OWN REQUESTS STILL PENDING: ${pending.length}, newest first (what | details | waiting on | where to see it):`);
  list(pending, SHOW.pending, (i) => `- ${i.what} | ${i.detail} | ${i.waitingOn} | ${i.place.label}`, 'requests');

  lines.push(decided.length === 0
    ? "LATEST DECISIONS ON THE USER'S REQUESTS: none yet"
    : "LATEST DECISIONS ON THE USER'S REQUESTS, newest request first (what | details | result):");
  decided.forEach((i) => lines.push(`- ${i.what} | ${i.detail} | ${i.result}`));

  if (inbox.isSchool) {
    const { pollsToAnswer: polls, equipment } = inbox;
    lines.push(polls.length === 0
      ? "OPEN CLUB POLLS THE USER HASN'T VOTED IN: none"
      : `OPEN CLUB POLLS THE USER HASN'T VOTED IN: ${polls.length} (question | choices | last day to vote | where to vote):`);
    list(polls, SHOW.polls, (p) => `- ${p.question} | ${p.choices.join(', ')} | ${p.closesOn || 'no last day'} | ${p.place.label}`, 'polls');
    lines.push(equipment.length === 0
      ? "EQUIPMENT IN THE USER'S CLUBS: none"
      : "EQUIPMENT IN THE USER'S CLUBS (name | status | who has it and when it's due back | kept in | notes | where to borrow or return it):");
    list(equipment, SHOW.equipment, (e) => `- ${e.name} | ${e.status} | ${e.borrower ? `${e.isMine ? 'the user' : e.borrower}, due ${e.dueOn}` : 'nobody'} | ${e.location || 'not given'} | ${e.notes || 'none'} | ${e.place.label}`, 'items');
    return lines.join('\n');
  }

  const { myTasks: tasks } = inbox;
  lines.push(tasks.length === 0
    ? 'UNFINISHED TASKS ASSIGNED TO THE USER: none'
    : `UNFINISHED TASKS ASSIGNED TO THE USER: ${tasks.length}, soonest due first (task | due | status | priority | held up by | where to see it):`);
  list(tasks, SHOW.tasks, (t) => `- ${t.title} | ${t.dueDate ? `${t.dueDate}${t.overdue ? ' (overdue)' : ''}` : 'no due date'} | ${t.status} | ${t.priority} | ${t.waitingFor.join('; ') || 'nothing'} | ${t.place.label}`, 'tasks');
  return lines.join('\n');
}
