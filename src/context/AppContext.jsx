import React, { createContext, useContext, useEffect, useMemo, useReducer, useState, useCallback } from 'react';
import { nextId, generateJoinCode } from '../utils/id.js';
import { todayISO } from '../utils/date.js';
import {
  seedUsers, seedClubs, seedMemberships, seedEvents, seedRooms,
  seedRoomBookings, seedEquipmentRequests, seedClubRequests, seedClubJoinRequests, seedPlannerItems,
} from '../data/seedData.js';

// Bump the version suffix whenever the shape of persisted data changes
// (new collection, new required field, etc.) so old localStorage data
// doesn't linger around missing fields the app now expects.
const STORAGE_KEY = 'clubhub:data:v2';
const SESSION_KEY = 'clubhub:session:v1';

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Could not read saved Club Hub data, starting fresh.', err);
  }
  return {
    users: seedUsers,
    clubs: seedClubs,
    memberships: seedMemberships,
    events: seedEvents,
    rooms: seedRooms,
    roomBookings: seedRoomBookings,
    equipmentRequests: seedEquipmentRequests,
    clubRequests: seedClubRequests,
    clubJoinRequests: seedClubJoinRequests,
    plannerItems: seedPlannerItems,
  };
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
      return loadInitialStateFresh();

    case 'SIGNUP_USER': {
      return { ...state, users: [...state.users, action.user] };
    }

    case 'APPROVE_ACCOUNT': {
      return {
        ...state,
        users: state.users.map((u) => (u.id === action.userId ? { ...u, status: 'approved' } : u)),
      };
    }

    case 'DENY_ACCOUNT': {
      return {
        ...state,
        users: state.users.map((u) => (u.id === action.userId ? { ...u, status: 'denied' } : u)),
      };
    }

    case 'JOIN_CLUB_WITH_CODE': {
      // Callers are expected to have already validated the code client-side (see
      // JoinClubForm) so they can show an inline error; this is the write step.
      const club = state.clubs.find((c) => c.id === action.clubId);
      if (!club || !club.joinCode || club.joinCode.toUpperCase() !== action.code.trim().toUpperCase()) return state;
      const alreadyMember = state.memberships.some((m) => m.userId === action.userId && m.clubId === action.clubId);
      if (alreadyMember) return state;
      const membership = { id: nextId('mem'), userId: action.userId, clubId: action.clubId, role: 'member' };
      return { ...state, memberships: [...state.memberships, membership] };
    }

    case 'REQUEST_JOIN_CLUB': {
      const alreadyMember = state.memberships.some((m) => m.userId === action.userId && m.clubId === action.clubId);
      const alreadyPending = state.clubJoinRequests.some(
        (r) => r.userId === action.userId && r.clubId === action.clubId && r.status === 'pending'
      );
      if (alreadyMember || alreadyPending) return state;
      const request = {
        id: nextId('joinreq'),
        clubId: action.clubId,
        userId: action.userId,
        message: action.message || '',
        status: 'pending',
        createdAt: todayISO(),
      };
      return { ...state, clubJoinRequests: [request, ...state.clubJoinRequests] };
    }

    case 'APPROVE_JOIN_REQUEST': {
      const request = state.clubJoinRequests.find((r) => r.id === action.requestId);
      if (!request) return state;
      const alreadyMember = state.memberships.some((m) => m.userId === request.userId && m.clubId === request.clubId);
      const newMembership = alreadyMember
        ? null
        : { id: nextId('mem'), userId: request.userId, clubId: request.clubId, role: 'member' };
      return {
        ...state,
        memberships: newMembership ? [...state.memberships, newMembership] : state.memberships,
        clubJoinRequests: state.clubJoinRequests.map((r) => (r.id === action.requestId ? { ...r, status: 'approved' } : r)),
      };
    }

    case 'DENY_JOIN_REQUEST': {
      return {
        ...state,
        clubJoinRequests: state.clubJoinRequests.map((r) => (
          r.id === action.requestId ? { ...r, status: 'denied', denyNote: action.note || '' } : r
        )),
      };
    }

    case 'REGENERATE_JOIN_CODE': {
      return {
        ...state,
        clubs: state.clubs.map((c) => (c.id === action.clubId ? { ...c, joinCode: generateJoinCode() } : c)),
      };
    }

    case 'LEAVE_CLUB': {
      return {
        ...state,
        memberships: state.memberships.filter(
          (m) => !(m.userId === action.userId && m.clubId === action.clubId)
        ),
      };
    }

    case 'SET_MEMBER_ROLE': {
      return {
        ...state,
        memberships: state.memberships.map((m) => (
          m.userId === action.userId && m.clubId === action.clubId ? { ...m, role: action.role } : m
        )),
      };
    }

    case 'UPDATE_CLUB_THEME': {
      return {
        ...state,
        clubs: state.clubs.map((c) => (
          c.id === action.clubId ? { ...c, theme: { ...c.theme, ...action.theme } } : c
        )),
      };
    }

    case 'UPDATE_CLUB_PROFILE': {
      return {
        ...state,
        clubs: state.clubs.map((c) => (
          c.id === action.clubId ? { ...c, ...action.patch } : c
        )),
      };
    }

    case 'REQUEST_NEW_CLUB': {
      const request = {
        id: nextId('clubreq'),
        name: action.name,
        tagline: action.tagline,
        description: action.description,
        proposedBy: action.proposedBy,
        status: 'pending',
        createdAt: todayISO(),
      };
      return { ...state, clubRequests: [request, ...state.clubRequests] };
    }

    case 'APPROVE_CLUB_REQUEST': {
      const request = state.clubRequests.find((r) => r.id === action.requestId);
      if (!request) return state;
      const clubId = nextId('club');
      const newClub = {
        id: clubId,
        name: request.name,
        tagline: request.tagline,
        description: request.description,
        advisorId: request.proposedBy,
        status: 'approved',
        joinCode: generateJoinCode(),
        theme: {
          accent: '#4f5bd5',
          accentSoft: '#eef0fd',
          banner: 'linear-gradient(135deg, #33395c 0%, #4f5bd5 55%, #7d8cff 100%)',
          emoji: '⭐',
        },
        createdAt: todayISO(),
      };
      const newMembership = { id: nextId('mem'), userId: request.proposedBy, clubId, role: 'advisor' };
      return {
        ...state,
        clubs: [...state.clubs, newClub],
        memberships: [...state.memberships, newMembership],
        clubRequests: state.clubRequests.map((r) => (r.id === action.requestId ? { ...r, status: 'approved' } : r)),
      };
    }

    case 'DENY_CLUB_REQUEST': {
      return {
        ...state,
        clubRequests: state.clubRequests.map((r) => (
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

    case 'SUBMIT_EQUIPMENT_REQUEST': {
      const req = {
        id: nextId('req'),
        clubId: action.clubId,
        requestedBy: action.requestedBy,
        item: action.item,
        quantity: action.quantity,
        reason: action.reason,
        status: 'pending_advisor',
        createdAt: todayISO(),
        history: [{ status: 'pending_advisor', by: action.requestedBy, at: todayISO(), note: 'Submitted request.' }],
      };
      return { ...state, equipmentRequests: [req, ...state.equipmentRequests] };
    }

    case 'ADVISOR_DECIDE_EQUIPMENT': {
      const nextStatus = action.decision === 'forward' ? 'pending_admin' : 'denied';
      return {
        ...state,
        equipmentRequests: state.equipmentRequests.map((r) => (
          r.id === action.requestId
            ? {
                ...r,
                status: nextStatus,
                history: [...r.history, { status: nextStatus, by: action.by, at: todayISO(), note: action.note || '' }],
              }
            : r
        )),
      };
    }

    case 'ADMIN_DECIDE_EQUIPMENT': {
      const nextStatus = action.decision === 'approve' ? 'approved' : 'denied';
      return {
        ...state,
        equipmentRequests: state.equipmentRequests.map((r) => (
          r.id === action.requestId
            ? {
                ...r,
                status: nextStatus,
                history: [...r.history, { status: nextStatus, by: action.by, at: todayISO(), note: action.note || '' }],
              }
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
        roomId: action.roomId,
        clubId: action.clubId,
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
        roomBookings: state.roomBookings.map((b) => (
          b.id === action.bookingId ? { ...b, status: action.status } : b
        )),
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

    default:
      return state;
  }
}

function loadInitialStateFresh() {
  return {
    users: seedUsers,
    clubs: seedClubs,
    memberships: seedMemberships,
    events: seedEvents,
    rooms: seedRooms,
    roomBookings: seedRoomBookings,
    equipmentRequests: seedEquipmentRequests,
    clubRequests: seedClubRequests,
    clubJoinRequests: seedClubJoinRequests,
    plannerItems: seedPlannerItems,
  };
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
      console.warn('Could not persist Club Hub data.', err);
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
    if (user.status === 'pending') return { ok: false, error: 'Your account is still awaiting admin approval.' };
    if (user.status === 'denied') return { ok: false, error: 'This account request was denied. Contact your school admin.' };
    setCurrentUserId(user.id);
    return { ok: true, user };
  }, [state.users, setCurrentUserId]);

  const logout = useCallback(() => {
    setCurrentUserId(null);
  }, [setCurrentUserId]);

  const signup = useCallback(({ name, email, password, role, title }) => {
    const emailTaken = state.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (emailTaken) return { ok: false, error: 'An account with that email already exists.' };
    const user = {
      id: nextId('user'),
      name: name.trim(),
      email: email.trim(),
      password,
      role,
      status: 'pending',
      title: title || '',
    };
    dispatch({ type: 'SIGNUP_USER', user });
    return { ok: true, user };
  }, [state.users]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) || null,
    [state.users, currentUserId]
  );

  const usersById = useMemo(() => Object.fromEntries(state.users.map((u) => [u.id, u])), [state.users]);
  const clubsById = useMemo(() => Object.fromEntries(state.clubs.map((c) => [c.id, c])), [state.clubs]);
  const roomsById = useMemo(() => Object.fromEntries(state.rooms.map((r) => [r.id, r])), [state.rooms]);

  const value = useMemo(() => ({
    state,
    dispatch,
    currentUser,
    usersById,
    clubsById,
    roomsById,
    login,
    logout,
    signup,
    toasts,
    pushToast,
    dismissToast,
  }), [state, currentUser, usersById, clubsById, roomsById, login, logout, signup, toasts, pushToast, dismissToast]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
