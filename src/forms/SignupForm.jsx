import React, { useState } from 'react';
import { ArrowLeft, GraduationCap, Building2, PlusCircle } from 'lucide-react';
import { isValidEmail } from '../utils/emailService.js';
import { APP_NAME, WORKSPACE_TYPES } from '../utils/terms.js';

// The three ways to finish signing up.
const PATHS = [
  { key: 'school', label: 'Join my school', hint: 'You need the school code from your school.', Icon: GraduationCap },
  { key: 'organization', label: 'Join my organization', hint: 'Pick your company; its admin approves you.', Icon: Building2 },
  { key: 'register', label: 'Register a new one', hint: `Put your school or organization on ${APP_NAME}.`, Icon: PlusCircle },
];

/**
 * Two steps: (1) basic details, (2) where you belong:
 *  - a school: enter its code and you're in right away, as a student;
 *  - an organization: pick it, and its admin approves you and sets your role;
 *  - or register a new school or organization for the platform owner to approve.
 *
 * There is deliberately no role choice here. Admins assign roles, and
 * everything else (title, theme, reminders) is set up on your first sign-in.
 */
export default function SignupForm({ organizations, onSubmitted }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [path, setPath] = useState('school');
  const [schoolCode, setSchoolCode] = useState('');
  const [companyId, setCompanyId] = useState(organizations[0]?.id || '');
  const [newType, setNewType] = useState('school');
  const [newName, setNewName] = useState('');
  const [newTagline, setNewTagline] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [error, setError] = useState('');

  const handleDetailsNext = (e) => {
    e.preventDefault();
    if (!name.trim()) return setError('Enter your full name.');
    if (!isValidEmail(email)) return setError('Enter a valid email address.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setError('');
    setStep(2);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const payload = { name, email, password };
    if (path === 'school') {
      if (!schoolCode.trim()) return setError('Enter your school code.');
      payload.schoolCode = schoolCode;
    } else if (path === 'organization') {
      if (!companyId) return setError('Select your organization.');
      payload.companyId = companyId;
    } else {
      if (!newName.trim()) return setError(`Enter the ${newType === 'school' ? 'school' : 'organization'}'s name.`);
      payload.proposedCompany = {
        type: newType,
        name: newName.trim(),
        tagline: newTagline.trim(),
        description: newDescription.trim(),
      };
    }
    const result = onSubmitted(payload);
    if (result && !result.ok) setError(result.error);
  };

  const errorMessage = error && (
    <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.9em' }}>{error}</p>
  );
  const submitLabel = { school: 'Join school', organization: 'Request to join', register: 'Submit for approval' }[path];

  return (
    <div>
      <ol className="signup-steps" aria-label="Sign-up progress">
        <li className={step === 1 ? 'is-current' : 'is-done'} aria-current={step === 1 ? 'step' : undefined}>Your details</li>
        <li className={step === 2 ? 'is-current' : ''} aria-current={step === 2 ? 'step' : undefined}>Where you belong</li>
      </ol>

      {step === 1 ? (
        <form onSubmit={handleDetailsNext} noValidate>
          <div className="field">
            <label htmlFor="signup-name">Full name</label>
            <input id="signup-name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="signup-email">Email</label>
            <input id="signup-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <p className="field-hint">At least 6 characters.</p>
          </div>
          {errorMessage}
          <button type="submit" className="primary" style={{ width: '100%' }}>Continue</button>
        </form>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <fieldset className="choice-group">
            <legend>Where do you belong?</legend>
            {PATHS.map(({ key, label, hint, Icon }) => (
              <label key={key} className={`choice-card${path === key ? ' is-selected' : ''}`}>
                <input
                  type="radio"
                  name="signup-path"
                  value={key}
                  checked={path === key}
                  onChange={() => { setPath(key); setError(''); }}
                  className="sr-only"
                />
                <Icon size={20} aria-hidden="true" />
                <span>
                  <strong>{label}</strong>
                  <span className="choice-card-hint">{hint}</span>
                </span>
              </label>
            ))}
          </fieldset>

          {path === 'school' && (
            <div className="field">
              <label htmlFor="signup-school-code">School code</label>
              <input
                id="signup-school-code"
                type="text"
                autoComplete="off"
                placeholder="e.g. LIONS-26"
                value={schoolCode}
                onChange={(e) => setSchoolCode(e.target.value)}
                className="code-input"
              />
              <p className="field-hint">Your school gives you this. You join as a student right away; a school admin can change your role later.</p>
            </div>
          )}

          {path === 'organization' && (
            organizations.length === 0 ? (
              <p className="field-hint">No organizations are on {APP_NAME} yet. Choose “Register a new one”.</p>
            ) : (
              <div className="field">
                <label htmlFor="signup-company">Which organization?</label>
                <select id="signup-company" required value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
                  {organizations.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <p className="field-hint">Its admin reviews your request and decides your role (employee or manager).</p>
              </div>
            )
          )}

          {path === 'register' && (
            <>
              <fieldset className="picker-group">
                <legend>What kind?</legend>
                <div className="mode-options">
                  {WORKSPACE_TYPES.map((type) => (
                    <label key={type.key} className={`mode-option${newType === type.key ? ' is-selected' : ''}`}>
                      <input
                        type="radio"
                        name="signup-new-type"
                        value={type.key}
                        checked={newType === type.key}
                        onChange={() => setNewType(type.key)}
                        className="sr-only"
                      />
                      {type.label}
                    </label>
                  ))}
                </div>
                <p className="field-hint">{WORKSPACE_TYPES.find((t) => t.key === newType).hint} You'll be its admin once the platform owner approves it.</p>
              </fieldset>
              <div className="field">
                <label htmlFor="signup-new-name">{newType === 'school' ? 'School name' : 'Organization name'}</label>
                <input id="signup-new-name" type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="signup-new-tagline">Tagline (optional)</label>
                <input id="signup-new-tagline" type="text" value={newTagline} onChange={(e) => setNewTagline(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="signup-new-description">Short description (optional)</label>
                <textarea id="signup-new-description" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} />
              </div>
            </>
          )}

          {errorMessage}

          <div className="page-actions" style={{ marginTop: '1.25em' }}>
            <button type="button" className="ghost" onClick={() => { setError(''); setStep(1); }}>
              <ArrowLeft size={15} aria-hidden="true" /> Back
            </button>
            <button type="submit" className="primary" style={{ flex: 1 }}>{submitLabel}</button>
          </div>
        </form>
      )}
    </div>
  );
}
