import React, { useMemo, useState } from 'react';
import { Mail, Send, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { isEmailConfigured, isValidEmail, buildMailtoLink } from '../utils/emailService.js';
import {
  LEAD_OPTIONS, getReminderPrefs, collectUpcoming, buildTestEmail, describeEmailResult,
} from '../utils/reminders.js';
import { useSendEmail, useRunDigest } from '../hooks/useReminders.js';
import { formatFriendlyDate, formatRelativeTime } from '../utils/date.js';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import AppearancePicker from '../components/common/AppearancePicker.jsx';

const STATUS_BADGES = {
  sent: { tone: 'success', label: 'Sent' },
  preview: { tone: 'info', label: 'Preview only' },
  failed: { tone: 'danger', label: 'Failed' },
};

export default function SettingsPage() {
  const { state, dispatch, currentUser, pushToast } = useApp();
  const prefs = getReminderPrefs(currentUser);
  const sendEmail = useSendEmail();
  const runDigest = useRunDigest();
  const connected = isEmailConfigured();

  const [email, setEmail] = useState(prefs.email);
  const [enabled, setEnabled] = useState(prefs.enabled);
  const [leadDays, setLeadDays] = useState(prefs.leadDays);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const hasUnsavedChanges = email !== prefs.email || enabled !== prefs.enabled || leadDays !== prefs.leadDays;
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
      prefs: { reminderEmail: email.trim(), remindersEnabled: enabled, reminderLeadDays: leadDays },
    });
    pushToast('Reminder settings saved.');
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
          <p className="subtitle">Change how Company Hub looks for you, and when it emails you about what's coming up.</p>
        </div>
      </div>

      <section className="card" aria-labelledby="appearance-heading" style={{ marginBottom: '1.75em' }}>
        <h2 id="appearance-heading" style={{ fontSize: '1.1em' }}>Appearance</h2>
        <p className="field-hint" style={{ marginTop: 0, marginBottom: '1em' }}>
          Saved to your account and applied right away.
        </p>
        <AppearancePicker />
      </section>

      <h2 style={{ fontSize: '1.1em' }}>Email reminders</h2>
      <div className={`card service-status ${connected ? 'is-connected' : ''}`} role="status">
        {connected ? <CheckCircle2 size={20} aria-hidden="true" /> : <AlertTriangle size={20} aria-hidden="true" />}
        <div>
          <strong>{connected ? 'Email service connected' : 'Preview mode — emails are not being delivered'}</strong>
          <p style={{ margin: '0.2em 0 0', fontSize: '0.9em' }}>
            {connected
              ? 'Reminders are delivered to your inbox through EmailJS.'
              : 'No email service is connected to this copy of Company Hub, so each reminder is saved in the outbox below instead of being sent. Setup steps are in the project README.'}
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
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
            <span>
              <strong>Email me a reminder digest</strong>
              <span className="field-hint" style={{ display: 'block', marginTop: 0 }}>
                Sent when you open Company Hub and something new has come within your lead time. Each item is only emailed once.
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

          {error && <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.9em' }}>{error}</p>}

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
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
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
