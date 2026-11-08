import React, { createContext, useContext, useEffect, useMemo, useReducer, useState, useCallback } from 'react';
import { nextId, generateJoinCode } from '../utils/id.js';
import { todayISO } from '../utils/date.js';
import { readStoredAppearance, normalizeAppearance, applyAppearance, sameAppearance } from '../utils/theme.js';
import { buildNotifications, addNotifications } from '../utils/notifications.js';
import {
  restoreSession, startSession, endSession, parseSession, sessionDeadline, idleMinutesFor, SESSION_STORAGE_KEY,
} from '../utils/session.js';
import {
  seedCompanies, seedUsers, seedTeams, seedMemberships, seedEvents, seedRooms,
  seedRoomBookings, seedResourceRequests, seedTeamRequests, seedTeamJoinRequests,
  seedPlannerItems, seedChatGroups, seedChatMessages, seedLeaveRequests, seedQuestions, seedNotifications,
} from '../data/seedData.js';

// v4 added schools (workspace types), club pages, and the Lincoln High demo data.
const STORAGE_KEY = 'companyhub:data:v4';

// Data saved by earlier versions (including the older school "Club Hub"
// build). Their accounts were retired, so the saved copies are deleted
// rather than left sitting in the browser.
const RETIRED_KEYS = [
  'companyhub:data:v1', 'companyhub:data:v2', 'companyhub:data:v3', 'companyhub:session:v1',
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
    leaveRequests: seedLeaveRequests,
    questions: seedQuestions,
    notifications: seedNotifications,
    emailLog: [],
  };
}

function loadInitialState() {
  removeRetiredData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    // Spread over a fresh state so a collection added in a later version
    // (e.g. questions) exists even in data saved before it was introduced.
    if (raw) return { ...freshState(), ...JSON.parse(raw) };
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
    case 'RESET_DEMO_DATA':
      return freshState();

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
      // JoinTeamForm) so they can show an inline error; this is the write step.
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
      return { ...state, resourceRequests: [req, ...state.resourceRequests] };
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
      return { ...state, roomBookings: [booking, ...state.roomBookings] };
    }

    case 'DECIDE_ROOM_BOOKING': {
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

    case 'ADD_CHAT_MEMBERS': {
      return {
        ...state,
        chatGroups: state.chatGroups.map((g) => (
          g.id === action.groupId
            ? { ...g, memberIds: Array.from(new Set([...g.memberIds, ...action.userIds])) }
            : g
        )),
      };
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
function rootReducer(state, action) {
  const next = reducer(state, action);
  if (next === state) return state;
  const created = buildNotifications(action, state, next);
  return created.length ? addNotifications(next, created) : next;
}

const AppStateContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(rootReducer, undefined, loadInitialState);
  // Resume the saved session unless it ran out while the app was closed (utils/session.js).
  const [restored] = useState(() => restoreSession(state.users));
  const [currentUserId, setCurrentUserId] = useState(restored.userId);
  // Why the person was signed out automatically, for the log-in page; null otherwise.
  const [sessionNotice, setSessionNotice] = useState(restored.notice);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    if (restored.stale) endSession();
  }, [restored]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Could not persist Commons data.', err);
    }
  }, [state]);

  const pushToast = useCallback((message, tone = 'default') => {
    const id = nextId('toast');
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const login = useCallback((email, password) => {
    const user = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) return { ok: false, error: 'No account found with that email.' };
    if (user.password !== password) return { ok: false, error: 'Incorrect password.' };
    if (user.status === 'pending') return { ok: false, error: 'Your account is still awaiting approval.' };
    if (user.status === 'denied') return { ok: false, error: 'This account request was denied. Contact your company admin.' };
    startSession(user.id);
    setCurrentUserId(user.id);
    setSessionNotice(null);
    return { ok: true, user };
  }, [state.users]);

  /** Signs out. `notice` ({ reason, minutes }) is set when the session timed out, to explain why on the log-in page. */
  const logout = useCallback((notice = null) => {
    endSession();
    setCurrentUserId(null);
    setSessionNotice(notice);
  }, []);

  /** The log-in page has shown the sign-out notice, so stop sending people there for it. */
  const acknowledgeSessionNotice = useCallback(() => {
    setSessionNotice((notice) => (notice?.redirect ? { ...notice, redirect: false } : notice));
  }, []);

  // Keep every open tab on the same session: signing in or out in one tab
  // applies to the others too.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== SESSION_STORAGE_KEY) return;
      const next = e.newValue ? parseSession(e.newValue) : null;
      if (next) {
        setCurrentUserId(next.userId);
        return;
      }
      // Signed out elsewhere. If it was because time ran out, say so here too.
      const previous = e.oldValue ? parseSession(e.oldValue) : null;
      const user = previous && state.users.find((u) => u.id === previous.userId);
      let notice = null;
      if (user) {
        const minutes = idleMinutesFor(user);
        const { endsAt, reason } = sessionDeadline(previous, minutes);
        if (Date.now() >= endsAt - 2000) notice = { reason, minutes };
      }
      setCurrentUserId(null);
      setSessionNotice(notice);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [state.users]);

  /**
   * Two ways to sign up, neither of which lets a person choose their own role:
   *  - joining a company: starts as a pending employee; the company admin
   *    assigns the real role when approving (see APPROVE_ACCOUNT).
   *  - registering a new company: becomes that company's admin once the
   *    platform's super admin approves the company.
   */
  const signup = useCallback((payload) => {
    const emailTaken = state.users.some((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
    if (emailTaken) return { ok: false, error: 'An account with that email already exists.' };

    // Students join their school with its code: no approval needed, and they're signed in right away.
    if (payload.schoolCode) {
      const code = payload.schoolCode.trim().toUpperCase();
      const school = state.companies.find((c) => c.type === 'school' && c.joinCode?.toUpperCase() === code);
      if (!school) return { ok: false, error: "That school code doesn't match. Check with your school." };
      const student = {
        id: nextId('user'),
        name: payload.name.trim(),
        email: payload.email.trim(),
        password: payload.password,
        role: 'employee',
        status: 'approved',
        title: '',
        companyId: school.id,
        needsOnboarding: true,
      };
      dispatch({ type: 'SIGNUP_USER', user: student });
      startSession(student.id);
      setCurrentUserId(student.id);
      setSessionNotice(null);
      return { ok: true, user: student, joined: true };
    }

    const registeringCompany = Boolean(payload.proposedCompany);
    const user = {
      id: nextId('user'),
      name: payload.name.trim(),
      email: payload.email.trim(),
      password: payload.password,
      role: registeringCompany ? 'company_admin' : 'employee',
      status: 'pending',
      title: '',
      companyId: registeringCompany ? null : payload.companyId,
      needsOnboarding: true,
    };
    if (registeringCompany) user.proposedCompany = payload.proposedCompany;
    dispatch({ type: 'SIGNUP_USER', user });
    return { ok: true, user };
  }, [state.users, state.companies]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) || null,
    [state.users, currentUserId]
  );

  const usersById = useMemo(() => Object.fromEntries(state.users.map((u) => [u.id, u])), [state.users]);
  const companiesById = useMemo(() => Object.fromEntries(state.companies.map((c) => [c.id, c])), [state.companies]);
  const teamsById = useMemo(() => Object.fromEntries(state.teams.map((t) => [t.id, t])), [state.teams]);
  const roomsById = useMemo(() => Object.fromEntries(state.rooms.map((r) => [r.id, r])), [state.rooms]);

  // Appearance: the signed-in person's saved choice, or, when signed out,
  // whatever this browser last used.
  const [browserAppearance, setBrowserAppearance] = useState(readStoredAppearance);
  const appearance = useMemo(
    () => normalizeAppearance(currentUser?.appearance || browserAppearance),
    [currentUser, browserAppearance]
  );

  useEffect(() => {
    applyAppearance(appearance);
    // Keep the browser's copy in step, so signing out leaves the look you were using.
    setBrowserAppearance((prev) => (
      sameAppearance(prev, appearance) ? prev : appearance
    ));
  }, [appearance]);

  const setAppearance = useCallback((patch) => {
    const next = normalizeAppearance({ ...appearance, ...patch });
    setBrowserAppearance(next);
    if (currentUser) {
      dispatch({ type: 'UPDATE_USER_PREFS', userId: currentUser.id, prefs: { appearance: next } });
    }
  }, [appearance, currentUser]);

  const value = useMemo(() => ({
    state,
    dispatch,
    currentUser,
    usersById,
    companiesById,
    teamsById,
    roomsById,
    login,
    logout,
    sessionNotice,
    acknowledgeSessionNotice,
    signup,
    toasts,
    pushToast,
    dismissToast,
    appearance,
    setAppearance,
  }), [state, currentUser, usersById, companiesById, teamsById, roomsById, login, logout, sessionNotice, acknowledgeSessionNotice, signup, toasts, pushToast, dismissToast, appearance, setAppearance]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
