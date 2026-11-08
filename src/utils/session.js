// Sign-in sessions and their time limits.
//
// The session is saved in localStorage as { userId, startedAt, lastActiveAt }
// (times in milliseconds), so every open tab shares it and the limits still
// apply after the browser is closed and reopened. A session ends:
//   - after the person's idle limit passes with no activity (30 minutes unless
//     they pick another in Settings), with a warning a minute before; or
//   - MAX_SESSION_HOURS after signing in, however active the person is.
// The countdown and warning live in components/layout/SessionTimeout.jsx.

const SESSION_KEY = 'companyhub:session:v3';
// Earlier versions saved only the user id, with no times.
const LEGACY_SESSION_KEY = 'companyhub:session:v2';

export const IDLE_LIMIT_OPTIONS = [5, 15, 30, 60];
export const DEFAULT_IDLE_MINUTES = 30;
export const MAX_SESSION_HOURS = 12;
export const IDLE_WARNING_SECONDS = 60;
export const MAX_WARNING_SECONDS = 300;

/** The storage key, for listening to sign-ins and sign-outs in other tabs. */
export const SESSION_STORAGE_KEY = SESSION_KEY;

function save(session) {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* ignore */
  }
}

/** Parses a saved session, or returns null if it's missing or malformed. */
export function parseSession(raw) {
  try {
    const session = JSON.parse(raw);
    const valid = session && typeof session.userId === 'string'
      && Number.isFinite(session.startedAt) && Number.isFinite(session.lastActiveAt);
    return valid ? session : null;
  } catch {
    return null;
  }
}

export function startSession(userId) {
  const now = Date.now();
  const session = { userId, startedAt: now, lastActiveAt: now };
  save(session);
  return session;
}

export function readSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (raw) return parseSession(raw);
    // Signed in before sessions had limits: start the clock now.
    const legacyUserId = window.localStorage.getItem(LEGACY_SESSION_KEY);
    if (legacyUserId) {
      window.localStorage.removeItem(LEGACY_SESSION_KEY);
      return startSession(legacyUserId);
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function endSession() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}

/** Records activity now, so the idle countdown starts over. */
export function touchSession() {
  const session = readSession();
  if (session) save({ ...session, lastActiveAt: Date.now() });
}

/** The person's idle limit in minutes. */
export function idleMinutesFor(user) {
  return IDLE_LIMIT_OPTIONS.includes(user?.sessionIdleMinutes) ? user.sessionIdleMinutes : DEFAULT_IDLE_MINUTES;
}

/** When the session ends and why: 'idle' (no activity) or 'max' (the hard limit). */
export function sessionDeadline(session, idleMinutes) {
  const idleEndsAt = session.lastActiveAt + idleMinutes * 60 * 1000;
  const maxEndsAt = session.startedAt + MAX_SESSION_HOURS * 60 * 60 * 1000;
  return idleEndsAt <= maxEndsAt ? { endsAt: idleEndsAt, reason: 'idle' } : { endsAt: maxEndsAt, reason: 'max' };
}

/**
 * The session to resume when the app loads, if it hasn't run out.
 * Returns { userId, notice, stale }: notice explains a sign-out that happened
 * while the app was closed (its `redirect` flag sends the person to the log-in
 * page once, to read it), and stale means the saved session should be
 * cleared. Clearing is left to the caller so this stays safe to run twice
 * (React does that on purpose in development).
 */
export function restoreSession(users) {
  const session = readSession();
  if (!session) return { userId: null, notice: null, stale: false };
  const user = users.find((u) => u.id === session.userId);
  if (!user) return { userId: null, notice: null, stale: true };
  const minutes = idleMinutesFor(user);
  const { endsAt, reason } = sessionDeadline(session, minutes);
  if (Date.now() >= endsAt) return { userId: null, notice: { reason, minutes, redirect: true }, stale: true };
  return { userId: session.userId, notice: null, stale: false };
}

/** The message shown on the log-in page after an automatic sign-out. */
export function describeSignOut(notice) {
  if (!notice) return '';
  if (notice.reason === 'max') {
    return `Sessions end ${MAX_SESSION_HOURS} hours after you log in, so you were signed out. Your work is saved. Log in again to keep going.`;
  }
  return `You were signed out after ${notice.minutes} minutes without activity. Your work is saved. Log in again to pick up where you left off.`;
}
