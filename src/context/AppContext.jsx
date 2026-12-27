import React, { createContext, useContext, useEffect, useMemo, useReducer, useState, useCallback } from 'react';
import { nextId } from '../utils/id.js';
import { readStoredAppearance, normalizeAppearance, applyAppearance, saveGuestAppearance } from '../utils/theme.js';
import { useNotificationEmails } from '../hooks/useNotificationEmails.js';
import {
  restoreSession, startSession, endSession, parseSession, sessionDeadline, idleMinutesFor, SESSION_STORAGE_KEY,
} from '../utils/session.js';
import { STORAGE_KEY, loadInitialState, rootReducer } from './appStore.js';

const AppStateContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(rootReducer, undefined, loadInitialState);
  useNotificationEmails(state, dispatch);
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

  /** Settings: the signed-in person changes their own password. */
  const changePassword = useCallback((currentPassword, newPassword) => {
    if (currentUser.password !== currentPassword) return { ok: false, error: "Your current password isn't right." };
    if (currentPassword === newPassword) return { ok: false, error: 'Choose a password that is different from your current one.' };
    dispatch({ type: 'SET_PASSWORD', userId: currentUser.id, password: newPassword });
    return { ok: true };
  }, [currentUser]);

  /** "Forgot password?": only called once the emailed code has been checked (hooks/usePasswordReset.js). */
  const resetPassword = useCallback((userId, newPassword) => {
    dispatch({ type: 'SET_PASSWORD', userId, password: newPassword });
  }, []);

  const usersById = useMemo(() => Object.fromEntries(state.users.map((u) => [u.id, u])), [state.users]);
  const companiesById = useMemo(() => Object.fromEntries(state.companies.map((c) => [c.id, c])), [state.companies]);
  const teamsById = useMemo(() => Object.fromEntries(state.teams.map((t) => [t.id, t])), [state.teams]);
  const roomsById = useMemo(() => Object.fromEntries(state.rooms.map((r) => [r.id, r])), [state.rooms]);

  // Appearance is personal: a signed-in person sees only their own saved look
  // (the defaults until they choose one), so one person's theme never carries
  // over to the next person on the same browser. Signed-out pages use this
  // browser's separate guest look.
  const [guestAppearance, setGuestAppearance] = useState(readStoredAppearance);
  const appearance = useMemo(
    () => normalizeAppearance(currentUser ? currentUser.appearance : guestAppearance),
    [currentUser, guestAppearance]
  );

  useEffect(() => {
    applyAppearance(appearance);
  }, [appearance]);

  const setAppearance = useCallback((patch) => {
    const next = normalizeAppearance({ ...appearance, ...patch });
    if (currentUser) {
      dispatch({ type: 'UPDATE_USER_PREFS', userId: currentUser.id, prefs: { appearance: next } });
    } else {
      setGuestAppearance(next);
      saveGuestAppearance(next);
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
    changePassword,
    resetPassword,
    toasts,
    pushToast,
    dismissToast,
    appearance,
    setAppearance,
  }), [state, currentUser, usersById, companiesById, teamsById, roomsById, login, logout, sessionNotice, acknowledgeSessionNotice, signup, changePassword, resetPassword, toasts, pushToast, dismissToast, appearance, setAppearance]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
