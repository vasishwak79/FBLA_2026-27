import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import {
  readSession, touchSession, sessionDeadline, idleMinutesFor,
  IDLE_WARNING_SECONDS, MAX_WARNING_SECONDS, MAX_SESSION_HOURS,
} from '../../utils/session.js';

// Activity is saved at most this often, so moving the mouse doesn't write storage constantly.
const ACTIVITY_SAVE_MS = 10 * 1000;
const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'mousemove'];

const formatCountdown = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * Enforces the session limits from utils/session.js while someone is signed in:
 * activity keeps the session alive, a warning appears before it ends (with a
 * way to stay signed in, as WCAG 2.2.1 asks), and time running out signs the
 * person out and sends them to the log-in page with an explanation.
 */
export default function SessionTimeout() {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  const idleMinutes = idleMinutesFor(currentUser);
  const [warning, setWarning] = useState(null); // { reason, secondsLeft }
  const warningOpen = useRef(false);
  const maxWarningDismissed = useRef(false);
  const lastSaved = useRef(0);

  // Any activity restarts the idle countdown, except while the warning is up:
  // then only "Stay signed in" does, so the question gets a real answer.
  useEffect(() => {
    const onActivity = () => {
      if (warningOpen.current || Date.now() - lastSaved.current < ACTIVITY_SAVE_MS) return;
      lastSaved.current = Date.now();
      touchSession();
    };
    ACTIVITY_EVENTS.forEach((type) => window.addEventListener(type, onActivity, { passive: true }));
    return () => ACTIVITY_EVENTS.forEach((type) => window.removeEventListener(type, onActivity));
  }, []);

  // Check the clock every second. The session is read from storage each time,
  // so activity in another tab counts here too.
  useEffect(() => {
    const check = () => {
      const session = readSession();
      if (!session) return; // signed out in another tab; AppContext handles that
      const { endsAt, reason } = sessionDeadline(session, idleMinutes);
      const msLeft = endsAt - Date.now();

      if (msLeft <= 0) {
        warningOpen.current = false;
        logout({ reason, minutes: idleMinutes });
        navigate('/login', { replace: true });
        return;
      }

      const warnSeconds = reason === 'idle' ? IDLE_WARNING_SECONDS : MAX_WARNING_SECONDS;
      const showWarning = msLeft <= warnSeconds * 1000 && !(reason === 'max' && maxWarningDismissed.current);
      if (showWarning) {
        warningOpen.current = true;
        setWarning({ reason, secondsLeft: Math.ceil(msLeft / 1000), warnSeconds });
      } else if (warningOpen.current) {
        warningOpen.current = false;
        setWarning(null);
      }
    };
    check();
    const timer = setInterval(check, 1000);
    return () => clearInterval(timer);
  }, [idleMinutes, logout, navigate]);

  if (!warning) return null;

  const stay = () => {
    touchSession();
    lastSaved.current = Date.now();
    warningOpen.current = false;
    setWarning(null);
  };
  const dismissMaxWarning = () => {
    maxWarningDismissed.current = true;
    warningOpen.current = false;
    setWarning(null);
  };
  const signOutNow = () => {
    warningOpen.current = false;
    logout();
    navigate('/');
  };

  return (
    <SessionWarning
      warning={warning}
      idleMinutes={idleMinutes}
      onStay={warning.reason === 'idle' ? stay : dismissMaxWarning}
      onSignOut={signOutNow}
    />
  );
}

function SessionWarning({ warning, idleMinutes, onStay, onSignOut }) {
  const primaryRef = useRef(null);
  const isIdle = warning.reason === 'idle';

  // Move focus into the dialog when it opens, and put it back where it was afterward.
  useEffect(() => {
    const previous = document.activeElement;
    primaryRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onStay();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (previous instanceof HTMLElement) previous.focus();
    };
    // Runs only on open and close, not on every countdown tick.
  }, []);

  return (
    <div className="modal-backdrop session-backdrop">
      <div
        className="modal session-warning"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="session-warning-title"
        aria-describedby="session-warning-text"
      >
        <div className="session-warning-icon" aria-hidden="true"><Clock size={22} /></div>
        <h2 id="session-warning-title">{isIdle ? 'Are you still there?' : 'Your session is ending'}</h2>
        <p id="session-warning-text">
          {isIdle
            ? `For your security, Commons signs you out after ${idleMinutes} minutes without activity.`
            : `Sessions end ${MAX_SESSION_HOURS} hours after you log in. Your work is saved, so you can log in again to keep going.`}
          {' '}You'll be signed out in <strong>{formatCountdown(warning.secondsLeft)}</strong>.
        </p>
        <div className="session-meter" aria-hidden="true">
          <span style={{ width: `${(warning.secondsLeft / warning.warnSeconds) * 100}%` }} />
        </div>
        <div className="page-actions">
          <button ref={primaryRef} type="button" className="primary" onClick={onStay}>
            {isIdle ? 'Stay signed in' : 'OK'}
          </button>
          <button type="button" className="ghost" onClick={onSignOut}>Sign out now</button>
        </div>
      </div>
    </div>
  );
}
