import React, { createContext, useContext, useEffect, useMemo, useReducer, useState, useCallback } from 'react';
import { nextId, generateJoinCode } from '../utils/id.js';
import { todayISO } from '../utils/date.js';
import { readStoredAppearance, normalizeAppearance, applyAppearance } from '../utils/theme.js';
import {
  seedCompanies, seedUsers, seedTeams, seedMemberships, seedEvents, seedRooms,
  seedRoomBookings, seedResourceRequests, seedTeamRequests, seedTeamJoinRequests,
  seedPlannerItems, seedChatGroups, seedChatMessages, seedLeaveRequests,
} from '../data/seedData.js';

const STORAGE_KEY = 'companyhub:data:v3';
const SESSION_KEY = 'companyhub:session:v2';

// Data saved by earlier versions (including the older school "Club Hub"
// build). Their accounts were retired, so the saved copies are deleted
// rather than left sitting in the browser.
const RETIRED_KEYS = [
  'companyhub:data:v1', 'companyhub:data:v2', 'companyhub:session:v1',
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
    emailLog: [],
  };
}

function loadInitialState() {
  removeRetiredData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    // Spread over a fresh state so a collection added in a later version
    // (e.g. emailLog) exists even in data saved before it was introduced.
    if (raw) return { ...freshState(), ...JSON.parse(raw) };
  } catch (err) {
    console.warn('Could not read saved Company Hub data, starting fresh.', err);
  }
  return freshState();
}

function loadSession() {
  try {
    return window.localStorage.getItem(SESSION_KEY) || null;
  } catch {
    return null;
  }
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
      const newCompany = {
        id: companyId,
        name: user.proposedCompany.name,
        tagline: user.proposedCompany.tagline,
        description: user.proposedCompany.description,
        createdAt: todayISO(),
      };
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
      const newCompany = {
        id: companyId,
        name: action.company.name,
        tagline: action.company.tagline,
        description: action.company.description,
        createdAt: todayISO(),
      };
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

    case 'JOIN_TEAM_WITH_CODE': {
      // Callers are expected to have already validated the code client-side (see
      // JoinTeamForm) so they can show an inline error; this is the write step.
      const team = state.teams.find((t) => t.id === action.teamId);
      if (!team || !team.joinCode || team.joinCode.toUpperCase() !== action.code.trim().toUpperCase()) return state;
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
        theme: { accent: '#5b5fc7', icon: 'star' },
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

    case 'LOG_EMAIL': {
      const entry = { ...action.entry, id: nextId('email'), createdAt: new Date().toISOString() };
      return { ...state, emailLog: [entry, ...state.emailLog] };
    }

    default:
      return state;
  }
}

const AppStateContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);
  const [currentUserId, setCurrentUserIdState] = useState(loadSession);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Could not persist Company Hub data.', err);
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

  const setCurrentUserId = useCallback((id) => {
    setCurrentUserIdState(id);
    try {
      if (id) window.localStorage.setItem(SESSION_KEY, id);
      else window.localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const login = useCallback((email, password) => {
    const user = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) return { ok: false, error: 'No account found with that email.' };
    if (user.password !== password) return { ok: false, error: 'Incorrect password.' };
    if (user.status === 'pending') return { ok: false, error: 'Your account is still awaiting approval.' };
    if (user.status === 'denied') return { ok: false, error: 'This account request was denied. Contact your company admin.' };
    setCurrentUserId(user.id);
    return { ok: true, user };
  }, [state.users, setCurrentUserId]);

  const logout = useCallback(() => {
    setCurrentUserId(null);
  }, [setCurrentUserId]);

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
  }, [state.users]);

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
      prev.mode === appearance.mode && prev.accent === appearance.accent ? prev : appearance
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
    signup,
    toasts,
    pushToast,
    dismissToast,
    appearance,
    setAppearance,
  }), [state, currentUser, usersById, companiesById, teamsById, roomsById, login, logout, signup, toasts, pushToast, dismissToast, appearance, setAppearance]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
