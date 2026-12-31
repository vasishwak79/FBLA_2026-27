// The app's data store: what's saved in the browser, and how every action
// changes it. Pure functions only — the React side (session, toasts,
// appearance, the helper functions pages call) is in AppContext.jsx.

import { nextId, generateJoinCode } from '../utils/id.js';
import { todayISO } from '../utils/date.js';
import { buildNotifications, addNotifications } from '../utils/notifications.js';
import { bookingConflicts } from '../utils/roomBookings.js';
import { isPollClosed } from '../utils/polls.js';
import { isAvailable, MAX_LOAN_HISTORY } from '../utils/equipment.js';
import {
  seedCompanies, seedUsers, seedTeams, seedMemberships, seedEvents, seedRooms,
  seedRoomBookings, seedResourceRequests, seedTeamRequests, seedTeamJoinRequests,
  seedPlannerItems, seedChatGroups, seedChatMessages, seedChatReads, seedLeaveRequests, seedQuestions, seedNotifications,
  seedProjects, seedTasks, seedPolls, seedEquipment,
} from '../data/seedData.js';

// v4 added schools (workspace types), club pages, and the Lincoln High demo data;
// v5 added the presenter's own account (VITE_DEMO_EMAIL in .env.local).
// index.html reads this key too (to apply the signed-in person's theme before React loads).
export const STORAGE_KEY = 'companyhub:data:v5';

// Data saved by earlier versions (including the older school "Club Hub"
// build). Their accounts were retired, so the saved copies are deleted
// rather than left sitting in the browser.
const RETIRED_KEYS = [
  'companyhub:data:v1', 'companyhub:data:v2', 'companyhub:data:v3', 'companyhub:data:v4', 'companyhub:session:v1',
  'clubhub:data:v1', 'clubhub:data:v2', 'clubhub:session:v1',
];

function removeRetiredData() {
  try {
    RETIRED_KEYS.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    /* ignore */
  }
}

function freshState() {
  return {
    companies: seedCompanies,
    users: seedUsers,
    teams: seedTeams,
    memberships: seedMemberships,
    events: seedEvents,
    rooms: seedRooms,
    roomBookings: seedRoomBookings,
    resourceRequests: seedResourceRequests,
    teamRequests: seedTeamRequests,
    teamJoinRequests: seedTeamJoinRequests,
    plannerItems: seedPlannerItems,
    chatGroups: seedChatGroups,
    chatMessages: seedChatMessages,
    chatReads: seedChatReads,
    leaveRequests: seedLeaveRequests,
    questions: seedQuestions,
    projects: seedProjects,
    tasks: seedTasks,
    polls: seedPolls,
    equipment: seedEquipment,
    notifications: seedNotifications,
    emailLog: [],
  };
}

/** Task boards are for companies. School clubs used to have them, so older saved data may still hold club tasks. */
function withoutClubTasks(state) {
  const schools = new Set(state.companies.filter((c) => c.type === 'school').map((c) => c.id));
  const clubs = new Set(state.teams.filter((t) => schools.has(t.companyId)).map((t) => t.id));
  const isClubTaskNote = (n) => n.link?.includes('?tab=tasks') && clubs.has(n.link.split(/[/?]/)[2]);
  return {
    ...state,
    projects: state.projects.filter((p) => !clubs.has(p.teamId)),
    tasks: state.tasks.filter((t) => !clubs.has(t.teamId)),
    notifications: state.notifications.filter((n) => !isClubTaskNote(n)),
  };
}

export function loadInitialState() {
  removeRetiredData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    // Spread over a fresh state so a collection added in a later version
    // (e.g. questions) exists even in data saved before it was introduced.
    if (raw) return withoutClubTasks({ ...freshState(), ...JSON.parse(raw) });
  } catch (err) {
    console.warn('Could not read saved Commons data, starting fresh.', err);
  }
  return freshState();
}

/** A new company or school record. Schools get a code students use to sign up. */
function newWorkspace(id, details) {
  const type = details.type === 'school' ? 'school' : 'organization';
  return {
    id,
    type,
    name: details.name,
    tagline: details.tagline || '',
    description: details.description || '',
    ...(type === 'school' ? { joinCode: generateJoinCode(8) } : {}),
    createdAt: todayISO(),
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'SIGNUP_USER': {
      return { ...state, users: [...state.users, action.user] };
    }

    case 'APPROVE_ACCOUNT': {
      // The company admin chooses the role when approving; people never pick their own.
      return {
        ...state,
        users: state.users.map((u) => (
          u.id === action.userId ? { ...u, status: 'approved', role: action.role || 'employee' } : u
        )),
      };
    }

    case 'SET_ACCOUNT_ROLE': {
      return {
        ...state,
        users: state.users.map((u) => (u.id === action.userId ? { ...u, role: action.role } : u)),
      };
    }

    case 'DENY_ACCOUNT': {
      return {
        ...state,
        users: state.users.map((u) => (u.id === action.userId ? { ...u, status: 'denied' } : u)),
      };
    }

    case 'SET_PASSWORD': {
      return {
        ...state,
        users: state.users.map((u) => (u.id === action.userId ? { ...u, password: action.password } : u)),
      };
    }

    case 'APPROVE_COMPANY_SIGNUP': {
      const user = state.users.find((u) => u.id === action.userId);
      if (!user || !user.proposedCompany) return state;
      const companyId = nextId('company');
      const newCompany = newWorkspace(companyId, user.proposedCompany);
      return {
        ...state,
        companies: [...state.companies, newCompany],
        users: state.users.map((u) => (
          u.id === action.userId ? { ...u, companyId, status: 'approved' } : u
        )),
      };
    }

    case 'DENY_COMPANY_SIGNUP': {
      return {
        ...state,
        users: state.users.map((u) => (u.id === action.userId ? { ...u, status: 'denied' } : u)),
      };
    }

    case 'ADD_COMPANY': {
      const companyId = nextId('company');
      const newCompany = newWorkspace(companyId, action.company);
      const adminUser = {
        id: nextId('user'),
        name: action.admin.name,
        email: action.admin.email,
        password: action.admin.password,
        role: 'company_admin',
        companyId,
        status: 'approved',
        title: action.admin.title || 'Company Admin',
        needsOnboarding: true,
      };
      return {
        ...state,
        companies: [...state.companies, newCompany],
        users: [...state.users, adminUser],
      };
    }

    case 'REGENERATE_SCHOOL_CODE': {
      return {
        ...state,
        companies: state.companies.map((c) => (c.id === action.companyId ? { ...c, joinCode: generateJoinCode(8) } : c)),
      };
    }

    case 'JOIN_TEAM_WITH_CODE': {
      // Callers are expected to have already validated the code client-side (see
      // JoinTeamForm and utils/joinCodes.js) so they can show an inline error;
      // this is the write step.
      const team = state.teams.find((t) => t.id === action.teamId);
      if (!team || !team.joinCode || team.joinCode.toUpperCase() !== action.code.trim().toUpperCase()) return state;
      // Clubs that ask for an application can't be joined with the code alone (see REQUEST_JOIN_TEAM).
      if (team.requireApplication) return state;
      const alreadyMember = state.memberships.some((m) => m.userId === action.userId && m.teamId === action.teamId);
      if (alreadyMember) return state;
      const membership = { id: nextId('mem'), userId: action.userId, teamId: action.teamId, role: 'member' };
      return { ...state, memberships: [...state.memberships, membership] };
    }

    case 'REQUEST_JOIN_TEAM': {
      const alreadyMember = state.memberships.some((m) => m.userId === action.userId && m.teamId === action.teamId);
      const alreadyPending = state.teamJoinRequests.some(
        (r) => r.userId === action.userId && r.teamId === action.teamId && r.status === 'pending'
      );
      if (alreadyMember || alreadyPending) return state;
      const request = {
        id: nextId('joinreq'),
        teamId: action.teamId,
        userId: action.userId,
        message: action.message || '',
        status: 'pending',
        createdAt: todayISO(),
      };
      return { ...state, teamJoinRequests: [request, ...state.teamJoinRequests] };
    }

    case 'APPROVE_JOIN_REQUEST': {
      const request = state.teamJoinRequests.find((r) => r.id === action.requestId);
      if (!request) return state;
      const alreadyMember = state.memberships.some((m) => m.userId === request.userId && m.teamId === request.teamId);
      const newMembership = alreadyMember
        ? null
        : { id: nextId('mem'), userId: request.userId, teamId: request.teamId, role: 'member' };
      return {
        ...state,
        memberships: newMembership ? [...state.memberships, newMembership] : state.memberships,
        teamJoinRequests: state.teamJoinRequests.map((r) => (r.id === action.requestId ? { ...r, status: 'approved' } : r)),
      };
    }

    case 'DENY_JOIN_REQUEST': {
      return {
        ...state,
        teamJoinRequests: state.teamJoinRequests.map((r) => (
          r.id === action.requestId ? { ...r, status: 'denied', denyNote: action.note || '' } : r
        )),
      };
    }

    case 'REGENERATE_JOIN_CODE': {
      return {
        ...state,
        teams: state.teams.map((t) => (t.id === action.teamId ? { ...t, joinCode: generateJoinCode() } : t)),
      };
    }

    case 'LEAVE_TEAM': {
      return {
        ...state,
        // Their unfinished tasks go back to "nobody yet" so someone else can take them.
        tasks: state.tasks.map((t) => (
          t.teamId === action.teamId && t.assigneeId === action.userId && t.status !== 'done' ? { ...t, assigneeId: null } : t
        )),
        memberships: state.memberships.filter(
          (m) => !(m.userId === action.userId && m.teamId === action.teamId)
        ),
      };
    }

    case 'SET_MEMBER_ROLE': {
      return {
        ...state,
        memberships: state.memberships.map((m) => (
          m.userId === action.userId && m.teamId === action.teamId ? { ...m, role: action.role } : m
        )),
      };
    }

    case 'UPDATE_TEAM_THEME': {
      return {
        ...state,
        teams: state.teams.map((t) => (
          t.id === action.teamId ? { ...t, theme: { ...t.theme, ...action.theme } } : t
        )),
      };
    }

    case 'UPDATE_TEAM_PROFILE': {
      return {
        ...state,
        teams: state.teams.map((t) => (t.id === action.teamId ? { ...t, ...action.patch } : t)),
      };
    }

    case 'REQUEST_NEW_TEAM': {
      const request = {
        id: nextId('teamreq'),
        companyId: action.companyId,
        name: action.name,
        tagline: action.tagline,
        description: action.description,
        proposedBy: action.proposedBy,
        status: 'pending',
        createdAt: todayISO(),
      };
      return { ...state, teamRequests: [request, ...state.teamRequests] };
    }

    case 'APPROVE_TEAM_REQUEST': {
      const request = state.teamRequests.find((r) => r.id === action.requestId);
      if (!request) return state;
      const teamId = nextId('team');
      const newTeam = {
        id: teamId,
        companyId: request.companyId,
        name: request.name,
        tagline: request.tagline,
        description: request.description,
        advisorId: request.proposedBy,
        joinCode: generateJoinCode(),
        requireApplication: false,
        theme: { accent: '#0f766e', icon: 'star' },
        createdAt: todayISO(),
      };
      const newMembership = { id: nextId('mem'), userId: request.proposedBy, teamId, role: 'manager' };
      return {
        ...state,
        teams: [...state.teams, newTeam],
        memberships: [...state.memberships, newMembership],
        teamRequests: state.teamRequests.map((r) => (r.id === action.requestId ? { ...r, status: 'approved' } : r)),
      };
    }

    case 'DENY_TEAM_REQUEST': {
      return {
        ...state,
        teamRequests: state.teamRequests.map((r) => (
          r.id === action.requestId ? { ...r, status: 'denied', denyNote: action.note || '' } : r
        )),
      };
    }

    case 'ADD_EVENT': {
      const event = { ...action.event, id: nextId('event') };
      return { ...state, events: [...state.events, event] };
    }

    case 'UPDATE_EVENT': {
      return {
        ...state,
        events: state.events.map((e) => (e.id === action.eventId ? { ...e, ...action.patch } : e)),
      };
    }

    case 'DELETE_EVENT': {
      return { ...state, events: state.events.filter((e) => e.id !== action.eventId) };
    }

    case 'SUBMIT_RESOURCE_REQUEST': {
      const req = {
        id: nextId('req'),
        companyId: action.companyId,
        teamId: action.teamId,
        requestedBy: action.requestedBy,
        item: action.item,
        quantity: action.quantity,
        reason: action.reason,
        status: 'pending_manager',
        createdAt: todayISO(),
        history: [{ status: 'pending_manager', by: action.requestedBy, at: todayISO(), note: 'Submitted request.' }],
      };
      return { ...state, resourceRequests: [req, ...state.resourceRequests], tasks: linkToTask(state.tasks, action.taskId, 'resource', req.id) };
    }

    case 'MANAGER_DECIDE_RESOURCE': {
      const nextStatus = action.decision === 'forward' ? 'pending_admin' : 'denied';
      return {
        ...state,
        resourceRequests: state.resourceRequests.map((r) => (
          r.id === action.requestId
            ? { ...r, status: nextStatus, history: [...r.history, { status: nextStatus, by: action.by, at: todayISO(), note: action.note || '' }] }
            : r
        )),
      };
    }

    case 'ADMIN_DECIDE_RESOURCE': {
      const nextStatus = action.decision === 'approve' ? 'approved' : 'denied';
      return {
        ...state,
        resourceRequests: state.resourceRequests.map((r) => (
          r.id === action.requestId
            ? { ...r, status: nextStatus, history: [...r.history, { status: nextStatus, by: action.by, at: todayISO(), note: action.note || '' }] }
            : r
        )),
      };
    }

    case 'ADD_ROOM': {
      const room = { ...action.room, id: nextId('room') };
      return { ...state, rooms: [...state.rooms, room] };
    }

    case 'SUBMIT_ROOM_BOOKING': {
      // The form says so first; this makes sure a taken room can never be booked twice.
      if (bookingConflicts(state.roomBookings, action).approved.length > 0) return state;
      const booking = {
        id: nextId('booking'),
        companyId: action.companyId,
        roomId: action.roomId,
        teamId: action.teamId,
        requestedBy: action.requestedBy,
        date: action.date,
        startTime: action.startTime,
        endTime: action.endTime,
        purpose: action.purpose,
        status: 'pending',
        createdAt: todayISO(),
      };
      return { ...state, roomBookings: [booking, ...state.roomBookings], tasks: linkToTask(state.tasks, action.taskId, 'room', booking.id) };
    }

    case 'DECIDE_ROOM_BOOKING': {
      const wanted = state.roomBookings.find((b) => b.id === action.bookingId);
      if (!wanted) return state;
      if (action.status === 'approved' && bookingConflicts(state.roomBookings, wanted).approved.length > 0) return state;
      return {
        ...state,
        roomBookings: state.roomBookings.map((b) => (b.id === action.bookingId ? { ...b, status: action.status } : b)),
      };
    }

    case 'CANCEL_ROOM_BOOKING': {
      return { ...state, roomBookings: state.roomBookings.filter((b) => b.id !== action.bookingId) };
    }

    case 'ADD_PLANNER_ITEM': {
      const item = { ...action.item, id: nextId('plan'), done: false };
      return { ...state, plannerItems: [...state.plannerItems, item] };
    }

    case 'UPDATE_PLANNER_ITEM': {
      return {
        ...state,
        plannerItems: state.plannerItems.map((p) => (p.id === action.itemId ? { ...p, ...action.patch } : p)),
      };
    }

    case 'TOGGLE_PLANNER_ITEM': {
      return {
        ...state,
        plannerItems: state.plannerItems.map((p) => (p.id === action.itemId ? { ...p, done: !p.done } : p)),
      };
    }

    case 'DELETE_PLANNER_ITEM': {
      return { ...state, plannerItems: state.plannerItems.filter((p) => p.id !== action.itemId) };
    }

    case 'CREATE_CHAT_GROUP': {
      const group = {
        id: nextId('chat'),
        companyId: action.companyId,
        name: action.name,
        createdBy: action.createdBy,
        memberIds: Array.from(new Set([action.createdBy, ...action.memberIds])),
        createdAt: todayISO(),
      };
      return { ...state, chatGroups: [...state.chatGroups, group] };
    }

    case 'REMOVE_CHAT_MEMBER': {
      return {
        ...state,
        chatGroups: state.chatGroups.map((g) => (
          g.id === action.groupId ? { ...g, memberIds: g.memberIds.filter((id) => id !== action.userId) } : g
        )),
      };
    }

    case 'SEND_CHAT_MESSAGE': {
      const message = {
        id: nextId('msg'),
        groupId: action.groupId,
        senderId: action.senderId,
        text: action.text,
        createdAt: new Date().toISOString(),
      };
      return { ...state, chatMessages: [...state.chatMessages, message] };
    }

    // Opening a chat: everything up to `at` (its newest message) counts as seen.
    case 'MARK_CHAT_READ': {
      const reads = state.chatReads?.[action.userId] || {};
      return {
        ...state,
        chatReads: { ...state.chatReads, [action.userId]: { ...reads, [action.groupId]: action.at } },
      };
    }

    case 'SUBMIT_LEAVE': {
      const leave = { ...action.leave, id: nextId('leave'), status: 'pending', createdAt: todayISO() };
      return { ...state, leaveRequests: [leave, ...state.leaveRequests] };
    }

    case 'DECIDE_LEAVE': {
      return {
        ...state,
        leaveRequests: state.leaveRequests.map((l) => (
          l.id === action.leaveId ? { ...l, status: action.status, decidedBy: action.by } : l
        )),
      };
    }

    case 'CANCEL_LEAVE': {
      return { ...state, leaveRequests: state.leaveRequests.filter((l) => l.id !== action.leaveId) };
    }

    case 'UPDATE_USER_PREFS': {
      return {
        ...state,
        users: state.users.map((u) => (u.id === action.userId ? { ...u, ...action.prefs } : u)),
      };
    }

    // --- Questions up the chain of command (rules in utils/questions.js) ---
    case 'ASK_QUESTION': {
      const now = new Date().toISOString();
      const { question } = action;
      const record = {
        id: question.id || nextId('question'),
        companyId: question.companyId,
        teamId: question.teamId || null,
        askedBy: question.askedBy,
        subject: question.subject,
        status: 'open',
        level: question.level,
        assignedTo: question.assignedTo,
        createdAt: now,
        updatedAt: now,
        thread: [{ id: nextId('qe'), kind: 'asked', by: question.askedBy, to: question.assignedTo, at: now, text: question.text }],
      };
      return { ...state, questions: [record, ...state.questions] };
    }

    case 'ANSWER_QUESTION':
    case 'REFER_QUESTION':
    case 'FOLLOW_UP_QUESTION':
    case 'RESOLVE_QUESTION': {
      const now = new Date().toISOString();
      return {
        ...state,
        questions: state.questions.map((q) => (q.id === action.questionId ? updateQuestion(q, action, now) : q)),
      };
    }

    // --- School club polls (rules in utils/polls.js) ---
    case 'ADD_POLL': {
      const poll = {
        id: nextId('poll'),
        teamId: action.teamId,
        question: action.question,
        options: action.choices.map((text, i) => ({ id: `option-${i + 1}`, text })),
        votes: {},
        closesOn: action.closesOn || '',
        closedAt: null,
        createdBy: action.by,
        createdAt: new Date().toISOString(),
      };
      return { ...state, polls: [...state.polls, poll] };
    }

    case 'VOTE_POLL': {
      const poll = state.polls.find((p) => p.id === action.pollId);
      if (!poll || isPollClosed(poll) || !poll.options.some((o) => o.id === action.optionId)) return state;
      const votes = { ...poll.votes, [action.userId]: action.optionId };
      return { ...state, polls: state.polls.map((p) => (p.id === poll.id ? { ...p, votes } : p)) };
    }

    case 'CLOSE_POLL': {
      const closedAt = new Date().toISOString();
      return { ...state, polls: state.polls.map((p) => (p.id === action.pollId ? { ...p, closedAt } : p)) };
    }

    case 'DELETE_POLL': {
      return { ...state, polls: state.polls.filter((p) => p.id !== action.pollId) };
    }

    // --- School club equipment (rules in utils/equipment.js) ---
    case 'ADD_EQUIPMENT': {
      const { name, location, notes, outOfService } = action;
      const item = { id: nextId('equip'), teamId: action.teamId, name, location, notes, outOfService, loan: null, history: [] };
      return { ...state, equipment: [...state.equipment, item] };
    }

    case 'UPDATE_EQUIPMENT': {
      return {
        ...state,
        equipment: state.equipment.map((item) => (item.id === action.itemId ? { ...item, ...action.patch } : item)),
      };
    }

    case 'DELETE_EQUIPMENT': {
      return { ...state, equipment: state.equipment.filter((item) => item.id !== action.itemId || item.loan) };
    }

    case 'CHECK_OUT_EQUIPMENT': {
      // Two people can't have the same thing, even if both had the page open.
      const wanted = state.equipment.find((item) => item.id === action.itemId);
      if (!wanted || !isAvailable(wanted)) return state;
      const loan = { userId: action.userId, takenOn: todayISO(), dueOn: action.dueOn, purpose: action.purpose };
      return { ...state, equipment: state.equipment.map((item) => (item.id === wanted.id ? { ...item, loan } : item)) };
    }

    case 'RETURN_EQUIPMENT': {
      const back = state.equipment.find((item) => item.id === action.itemId);
      if (!back?.loan) return state;
      const { userId, takenOn, dueOn } = back.loan;
      const history = [{ userId, takenOn, dueOn, returnedOn: todayISO() }, ...(back.history || [])].slice(0, MAX_LOAN_HISTORY);
      return { ...state, equipment: state.equipment.map((item) => (item.id === back.id ? { ...item, loan: null, history } : item)) };
    }

    // --- Task boards, for companies (rules in utils/tasks.js) ---
    case 'ADD_PROJECT': {
      const project = { ...action.project, id: nextId('project'), createdAt: todayISO() };
      return { ...state, projects: [...state.projects, project] };
    }

    case 'UPDATE_PROJECT': {
      return {
        ...state,
        projects: state.projects.map((p) => (p.id === action.projectId ? { ...p, ...action.patch } : p)),
      };
    }

    case 'DELETE_PROJECT': {
      // The work isn't lost: its tasks stay on the board, just not in a project.
      return {
        ...state,
        projects: state.projects.filter((p) => p.id !== action.projectId),
        tasks: state.tasks.map((t) => (t.projectId === action.projectId ? { ...t, projectId: null } : t)),
      };
    }

    case 'ADD_TASK': {
      const task = {
        ...action.task,
        id: nextId('task'),
        status: 'todo',
        checklist: [],
        comments: [],
        needs: [],
        createdBy: action.by,
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      return { ...state, tasks: [...state.tasks, task] };
    }

    case 'UPDATE_TASK': {
      return { ...state, tasks: state.tasks.map((t) => (t.id === action.taskId ? { ...t, ...action.patch } : t)) };
    }

    case 'MOVE_TASK': {
      const completedAt = action.status === 'done' ? new Date().toISOString() : null;
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.taskId ? { ...t, status: action.status, completedAt } : t)),
      };
    }

    case 'COMMENT_TASK': {
      const comment = { id: nextId('tc'), by: action.by, at: new Date().toISOString(), text: action.text };
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.taskId ? { ...t, comments: [...t.comments, comment] } : t)),
      };
    }

    case 'DELETE_TASK': {
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.taskId) };
    }

    // --- Notifications ---
    case 'MARK_NOTIFICATIONS_READ': {
      // With no ids, marks everything for that person.
      const ids = action.ids ? new Set(action.ids) : null;
      return {
        ...state,
        notifications: state.notifications.map((n) => (
          n.userId === action.userId && !n.read && (!ids || ids.has(n.id)) ? { ...n, read: true } : n
        )),
      };
    }

    case 'CLEAR_READ_NOTIFICATIONS': {
      return {
        ...state,
        notifications: state.notifications.filter((n) => !(n.userId === action.userId && n.read)),
      };
    }

    case 'LOG_EMAIL': {
      const entry = { ...action.entry, id: nextId('email'), createdAt: new Date().toISOString() };
      return { ...state, emailLog: [entry, ...state.emailLog] };
    }

    default:
      return state;
  }
}

/** Records on a task that a request was made for it (requests made elsewhere have no taskId). */
function linkToTask(tasks, taskId, type, id) {
  if (!taskId) return tasks;
  return tasks.map((t) => (t.id === taskId ? { ...t, needs: [...(t.needs || []), { type, id }] } : t));
}

/** One step in a question's life: the thread grows and the holder or status changes. */
function updateQuestion(question, action, now) {
  const entry = { id: nextId('qe'), by: action.by, at: now };
  switch (action.type) {
    case 'ANSWER_QUESTION':
      return {
        ...question,
        status: 'answered',
        assignedTo: action.by,
        updatedAt: now,
        thread: [...question.thread, { ...entry, kind: 'answer', text: action.text }],
      };
    case 'REFER_QUESTION':
      return {
        ...question,
        status: 'open',
        level: 'admin',
        assignedTo: action.to,
        updatedAt: now,
        thread: [...question.thread, { ...entry, kind: 'referred', to: action.to, text: action.note || '' }],
      };
    case 'FOLLOW_UP_QUESTION':
      return {
        ...question,
        status: 'open',
        updatedAt: now,
        thread: [...question.thread, { ...entry, kind: 'followup', text: action.text }],
      };
    case 'RESOLVE_QUESTION':
      return {
        ...question,
        status: 'resolved',
        updatedAt: now,
        thread: [...question.thread, { ...entry, kind: 'resolved', text: '' }],
      };
    default:
      return question;
  }
}

/** Runs an action, then adds whatever notifications it creates (rules in utils/notifications.js). */
export function rootReducer(state, action) {
  const next = reducer(state, action);
  if (next === state) return state;
  const created = buildNotifications(action, state, next);
  return created.length ? addNotifications(next, created) : next;
}
