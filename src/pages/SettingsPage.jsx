import React, { useMemo, useState } from 'react';
import { Mail, Send, CheckCircle2, AlertTriangle, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { isEmailConfigured, isValidEmail, buildMailtoLink } from '../utils/emailService.js';
import {
  LEAD_OPTIONS, getReminderPrefs, collectUpcoming, buildTestEmail, describeEmailResult,
} from '../utils/reminders.js';
import { useSendEmail, useRunDigest } from '../hooks/useReminders.js';
import { formatFriendlyDate, formatRelativeTime } from '../utils/date.js';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ChangePasswordForm from '../forms/ChangePasswordForm.jsx';
import AppearancePicker from '../components/common/AppearancePicker.jsx';
import {
  IDLE_LIMIT_OPTIONS, DEFAULT_IDLE_MINUTES, MAX_SESSION_HOURS, idleMinutesFor, readSession,
} from '../utils/session.js';

const STATUS_BADGES = {
  sent: { tone: 'success', label: 'Sent' },
  preview: { tone: 'info', label: 'Preview only' },
  failed: { tone: 'danger', label: 'Failed' },
};

export default function SettingsPage() {
  const { state, dispatch, currentUser, pushToast, logout } = useApp();
  const navigate = useNavigate();
  const prefs = getReminderPrefs(currentUser);
  const sendEmail = useSendEmail();
  const runDigest = useRunDigest();
  const connected = isEmailConfigured();

  const [email, setEmail] = useState(prefs.email);
  const [enabled, setEnabled] = useState(prefs.enabled);
  const [notify, setNotify] = useState(prefs.notify);
  const [leadDays, setLeadDays] = useState(prefs.leadDays);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const hasUnsavedChanges = email !== prefs.email || enabled !== prefs.enabled || leadDays !== prefs.leadDays || notify !== prefs.notify;
  const windowText = prefs.leadDays === 0
    ? 'due today'
    : `from today through the next ${prefs.leadDays} day${prefs.leadDays === 1 ? '' : 's'}`;

  const upcoming = useMemo(
    () => collectUpcoming(state, currentUser, prefs.leadDays),
    [state, currentUser, prefs.leadDays]
  );

  const outbox = useMemo(
    () => state.emailLog.filter((entry) => entry.userId === currentUser.id).slice(0, 10),
    [state.emailLog, currentUser.id]
  );

  const handleSave = (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    dispatch({
      type: 'UPDATE_USER_PREFS',
      userId: currentUser.id,
      prefs: { reminderEmail: email.trim(), remindersEnabled: enabled, reminderLeadDays: leadDays, emailNotifications: notify },
    });
    pushToast('Reminder settings saved.');
  };

  const session = readSession();
  const timeOf = (ms) => new Date(ms).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const dayAndTimeOf = (ms) => new Date(ms).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
  const idleLabel = (minutes) => (minutes === 60 ? '1 hour' : `${minutes} minutes`);

  const changeIdleLimit = (minutes) => {
    dispatch({ type: 'UPDATE_USER_PREFS', userId: currentUser.id, prefs: { sessionIdleMinutes: minutes } });
    pushToast(`You'll be signed out after ${idleLabel(minutes)} without activity.`);
  };

  const run = async (task) => {
    setBusy(true);
    const result = await task();
    setBusy(false);
    pushToast(result ? describeEmailResult(result) : 'Nothing is coming up in your reminder window.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p className="subtitle">Change how Commons looks for you, and when it emails you about what's coming up.</p>
        </div>
      </div>

      <section className="card" aria-labelledby="appearance-heading" style={{ marginBottom: '1.75em' }}>
        <h2 id="appearance-heading" style={{ fontSize: '1.1em' }}>Appearance</h2>
        <p className="field-hint" style={{ marginTop: 0, marginBottom: '1em' }}>
          Saved to your account and applied right away.
        </p>
        <AppearancePicker showAdvanced />
      </section>

      <section className="card" aria-labelledby="session-heading" style={{ marginBottom: '1.75em' }}>
        <h2 id="session-heading" style={{ fontSize: '1.1em' }}>Sign-in and security</h2>
        <p className="field-hint" style={{ marginTop: 0, marginBottom: '1em' }}>
          {session ? `Signed in since ${timeOf(session.startedAt)}. ` : ''}
          Commons signs you out on its own, so an unattended computer doesn't stay signed in.
        </p>
        <div className="field" style={{ maxWidth: '22em' }}>
          <label htmlFor="session-idle">Sign me out after this long without activity</label>
          <select
            id="session-idle"
            value={idleMinutesFor(currentUser)}
            onChange={(e) => changeIdleLimit(Number(e.target.value))}
          >
            {IDLE_LIMIT_OPTIONS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {idleLabel(minutes)}{minutes === DEFAULT_IDLE_MINUTES ? ' (default)' : ''}
              </option>
            ))}
          </select>
          <p className="field-hint">You get a one-minute warning first, with a button to stay signed in.</p>
        </div>
        <p style={{ margin: '0 0 1em', fontSize: '0.9em' }}>
          Every session also ends {MAX_SESSION_HOURS} hours after you log in, even if you're busy
          {session ? ` (yours ends ${dayAndTimeOf(session.startedAt + MAX_SESSION_HOURS * 60 * 60 * 1000)})` : ''}.
          Your work is always saved, so nothing is lost.
        </p>
        <button
          type="button"
          className="ghost"
          onClick={() => {
            logout();
            navigate('/');
          }}
        >
          <LogOut size={15} aria-hidden="true" /> Log out now
        </button>
      </section>

      <section className="card" aria-labelledby="password-heading" style={{ marginBottom: '1.75em' }}>
        <h2 id="password-heading" style={{ fontSize: '1.1em' }}>Password</h2>
        <ChangePasswordForm />
      </section>

      <h2 style={{ fontSize: '1.1em' }}>Email reminders</h2>
      <div className={`card service-status ${connected ? 'is-connected' : ''}`} role="status">
        {connected ? <CheckCircle2 size={20} aria-hidden="true" /> : <AlertTriangle size={20} aria-hidden="true" />}
        <div>
          <strong>{connected ? 'Email service connected' : 'Preview mode — emails are not being delivered'}</strong>
          <p style={{ margin: '0.2em 0 0', fontSize: '0.9em' }}>
            {connected
              ? 'Reminders are delivered to your inbox through EmailJS.'
              : 'No email service is connected to this copy of Commons, so each reminder is saved in the outbox below instead of being sent. Setup steps are in the project README.'}
          </p>
        </div>
      </div>

      <div className="grid cols-2" style={{ marginTop: '1.25em' }}>
        <form className="card" onSubmit={handleSave} noValidate>
          <h3 style={{ fontSize: '1em' }}>Reminder options</h3>

          <div className="field">
            <label htmlFor="reminder-email">Send reminders to</label>
            <input
              id="reminder-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <p className="field-hint">Saved in this browser. It is only shared with the email service when a reminder is sent.</p>
          </div>

          <label className="switch-row">
            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
            <span>
              <strong>Email me my notifications</strong>
              <span className="field-hint" style={{ display: 'block', marginTop: 0 }}>
                The moment something needs you or is decided (approvals, questions, new events), you get an email as well as the bell.
              </span>
            </span>
          </label>

          <label className="switch-row">
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
            <span>
              <strong>Email me a reminder digest</strong>
              <span className="field-hint" style={{ display: 'block', marginTop: 0 }}>
                Sent when you open Commons and something new has come within your lead time. Each item is only emailed once.
              </span>
            </span>
          </label>

          <div className="field">
            <label htmlFor="reminder-lead">Remind me</label>
            <select id="reminder-lead" value={leadDays} onChange={(e) => setLeadDays(Number(e.target.value))}>
              {LEAD_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          {error && <p role="alert" className="form-error">{error}</p>}

          <div className="page-actions">
            <button type="submit" className="primary" disabled={!hasUnsavedChanges}>Save settings</button>
          </div>
        </form>

        <div className="card">
          <h3 style={{ fontSize: '1em' }}>In your next digest</h3>
          <p className="field-hint" style={{ marginTop: 0 }}>
            Planner items, team events, and approved time off {windowText}.
          </p>
          {upcoming.length === 0 ? (
            <EmptyState title="Nothing coming up" description="Try a longer lead time." />
          ) : (
            <ul className="reminder-list">
              {upcoming.map((item) => (
                <li key={item.key}>
                  <strong>{item.title}</strong>
                  <span>{formatFriendlyDate(item.date)}{item.time ? ` · ${item.time}` : ''}{item.context ? ` · ${item.context}` : ''}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="page-actions" style={{ marginTop: '1em' }}>
            <button type="button" className="primary" disabled={busy || hasUnsavedChanges} onClick={() => run(() => runDigest({ includeAlreadySent: true }))}>
              <Send size={15} aria-hidden="true" /> Send digest now
            </button>
            <button type="button" className="ghost" disabled={busy || hasUnsavedChanges} onClick={() => run(() => sendEmail(buildTestEmail(currentUser)))}>
              <Mail size={15} aria-hidden="true" /> Send a test email
            </button>
          </div>
          {hasUnsavedChanges && <p className="field-hint">Save your settings first.</p>}
        </div>
      </div>

      <h3 style={{ fontSize: '1em', marginTop: '1.75em' }}>Outbox</h3>
      {outbox.length === 0 ? (
        <EmptyState title="No emails yet" description="Reminders you send will be listed here." />
      ) : (
        <ul className="stack-list">
          {outbox.map((entry) => {
            const badge = STATUS_BADGES[entry.status] || STATUS_BADGES.failed;
            return (
              <li key={entry.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6em', flexWrap: 'wrap' }}>
                  <div>
                    <strong>{entry.subject}</strong>
                    <p style={{ margin: '0.15em 0 0', color: 'var(--text-muted)', fontSize: '0.85em' }}>
                      To {entry.toEmail} · {formatRelativeTime(entry.createdAt)}
                    </p>
                    {entry.status === 'failed' && entry.error && (
                      <p style={{ margin: '0.2em 0 0', color: 'var(--danger)', fontSize: '0.85em' }}>{entry.error}</p>
                    )}
                  </div>
                  <Badge tone={badge.tone}>{badge.label}</Badge>
                </div>
                <details style={{ marginTop: '0.6em' }}>
                  <summary style={{ cursor: 'pointer', fontSize: '0.85em', color: 'var(--text-muted)' }}>Show message</summary>
                  <pre className="email-body">{entry.body}</pre>
                  {entry.status !== 'sent' && (
                    <a href={buildMailtoLink(entry)} style={{ fontSize: '0.88em' }}>Open this message in my mail app</a>
                  )}
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
