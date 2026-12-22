import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { isValidEmail } from '../utils/emailService.js';
import { LEAD_OPTIONS, getReminderPrefs } from '../utils/reminders.js';
import AppearancePicker from '../components/common/AppearancePicker.jsx';
import { useTerms } from '../hooks/useTerms.js';
import { APP_NAME } from '../utils/terms.js';
import { firstName } from '../utils/people.js';

const ROLE_DESCRIPTIONS = {
  organization: {
    employee: 'You can join teams, request resources, rooms, and time off, and use your planner and chats.',
    manager: 'Everything an employee can do, plus proposing new teams and starting group chats. Leading a specific team is set per team.',
    company_admin: 'You approve accounts, teams, rooms, resource requests, and managers’ time off for your company.',
  },
  school: {
    employee: 'Join clubs with the code an officer or advisor gives you, keep your own planner, and ask your advisor questions.',
    manager: 'Everything a student can do, plus starting clubs and group chats. Advising a specific club is set per club.',
    company_admin: 'You manage your school: the school code, teacher roles, new clubs, rooms, and requests.',
  },
};

const STEPS = ['Your profile', 'Look and feel', 'Reminders'];

/**
 * First sign-in after approval. Nothing here is required — every choice can
 * be changed later in Settings — but it gets a new person set up in one pass.
 */
export default function OnboardingPage() {
  const { currentUser, companiesById, dispatch, pushToast } = useApp();
  const navigate = useNavigate();
  const t = useTerms();
  const prefs = getReminderPrefs(currentUser);

  const [step, setStep] = useState(0);
  const [title, setTitle] = useState(currentUser.title || '');
  const [reminderEmail, setReminderEmail] = useState(prefs.email);
  const [remindersEnabled, setRemindersEnabled] = useState(prefs.enabled);
  const [leadDays, setLeadDays] = useState(prefs.leadDays);
  const [error, setError] = useState('');

  if (!currentUser.needsOnboarding) return <Navigate to="/" replace />;

  const company = companiesById[currentUser.companyId];
  const myFirstName = firstName(currentUser.name);

  const finish = (prefsToSave) => {
    dispatch({ type: 'UPDATE_USER_PREFS', userId: currentUser.id, prefs: { ...prefsToSave, needsOnboarding: false } });
    navigate('/', { replace: true });
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    if (!isValidEmail(reminderEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    finish({
      title: title.trim(),
      reminderEmail: reminderEmail.trim(),
      remindersEnabled,
      reminderLeadDays: leadDays,
    });
    pushToast(`You're all set, ${myFirstName}!`);
  };

  return (
    <div className="auth-shell">
      <div className="auth-card onboarding-card">
        <div className="card">
          <p className="eyebrow" style={{ marginBottom: '0.3em' }}>Welcome to {company?.name || APP_NAME}</p>
          <h1 style={{ fontSize: '1.4em' }}>Let's get you set up, {myFirstName}</h1>

          <ol className="signup-steps" aria-label="Setup progress">
            {STEPS.map((label, index) => (
              <li
                key={label}
                className={index === step ? 'is-current' : index < step ? 'is-done' : ''}
                aria-current={index === step ? 'step' : undefined}
              >
                {label}
              </li>
            ))}
          </ol>

          <form onSubmit={handleNext} noValidate>
            {step === 0 && (
              <>
                <div className="role-callout">
                  <span className="field-hint" style={{ margin: 0 }}>Your role, set by your {t.admin}</span>
                  <strong>{t.roles[currentUser.role] || currentUser.role}</strong>
                  <span>{ROLE_DESCRIPTIONS[t.kind][currentUser.role]}</span>
                </div>
                <div className="field">
                  <label htmlFor="onboard-title">{t.titleLabel} (optional)</label>
                  <input
                    id="onboard-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t.titleExample}
                  />
                  <p className="field-hint">Shown next to your name in the {t.workspace} directory.</p>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <p className="field-hint" style={{ marginTop: 0 }}>Pick what feels comfortable — the page changes as you choose.</p>
                <AppearancePicker />
              </>
            )}

            {step === 2 && (
              <>
                <div className="field">
                  <label htmlFor="onboard-email">Send reminders to</label>
                  <input
                    id="onboard-email"
                    type="email"
                    autoComplete="email"
                    value={reminderEmail}
                    onChange={(e) => setReminderEmail(e.target.value)}
                  />
                </div>
                <label className="switch-row">
                  <input type="checkbox" checked={remindersEnabled} onChange={(e) => setRemindersEnabled(e.target.checked)} />
                  <span>
                    <strong>Email me a digest of what's coming up</strong>
                    <span className="field-hint" style={{ display: 'block', marginTop: 0 }}>
                      Team events, planner items, and approved time off.
                    </span>
                  </span>
                </label>
                <div className="field">
                  <label htmlFor="onboard-lead">Remind me</label>
                  <select id="onboard-lead" value={leadDays} onChange={(e) => setLeadDays(Number(e.target.value))}>
                    {LEAD_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                {error && <p role="alert" className="form-error">{error}</p>}
              </>
            )}

            <div className="page-actions" style={{ marginTop: '1.5em' }}>
              {step > 0 && (
                <button type="button" className="ghost" onClick={() => { setError(''); setStep(step - 1); }}>
                  <ArrowLeft size={15} aria-hidden="true" /> Back
                </button>
              )}
              <button type="submit" className="primary" style={{ flex: 1 }}>
                {step < STEPS.length - 1 ? <>Next <ArrowRight size={15} aria-hidden="true" /></> : 'Finish setup'}
              </button>
            </div>
          </form>

          <p className="field-hint" style={{ textAlign: 'center', marginTop: '1em' }}>
            Everything here can be changed later in Settings.{' '}
            <button type="button" className="link-button" onClick={() => finish({ title: title.trim() })}>
              Skip setup
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
