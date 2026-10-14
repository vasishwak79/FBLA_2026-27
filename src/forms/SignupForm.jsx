import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { isValidEmail } from '../utils/emailService.js';

/**
 * Two steps: (1) basic details, (2) which company you belong to — or, if
 * your company isn't on Company Hub yet, register it.
 *
 * There is deliberately no role choice here. Your company admin picks your
 * role when they approve you, and everything else (job title, theme,
 * reminders) is set up on your first sign-in.
 */
export default function SignupForm({ companies, onSubmitted }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [registering, setRegistering] = useState(companies.length === 0);
  const [companyId, setCompanyId] = useState(companies[0]?.id || '');
  const [companyName, setCompanyName] = useState('');
  const [companyTagline, setCompanyTagline] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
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
    if (registering) {
      if (!companyName.trim()) return setError('Enter your company’s name.');
      payload.proposedCompany = {
        name: companyName.trim(),
        tagline: companyTagline.trim(),
        description: companyDescription.trim(),
      };
    } else {
      if (!companyId) return setError('Select the company you work for.');
      payload.companyId = companyId;
    }
    const result = onSubmitted(payload);
    if (result && !result.ok) setError(result.error);
  };

  const errorMessage = error && (
    <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.9em' }}>{error}</p>
  );

  return (
    <div>
      <ol className="signup-steps" aria-label="Sign-up progress">
        <li className={step === 1 ? 'is-current' : 'is-done'} aria-current={step === 1 ? 'step' : undefined}>Your details</li>
        <li className={step === 2 ? 'is-current' : ''} aria-current={step === 2 ? 'step' : undefined}>Your company</li>
      </ol>

      {step === 1 ? (
        <form onSubmit={handleDetailsNext} noValidate>
          <div className="field">
            <label htmlFor="signup-name">Full name</label>
            <input id="signup-name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="signup-email">Work email</label>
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
          {registering ? (
            <>
              <p className="field-hint" style={{ marginTop: 0 }}>
                You'll become this company's admin once the platform owner approves it.
              </p>
              <div className="field">
                <label htmlFor="signup-company-name">Company name</label>
                <input id="signup-company-name" type="text" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="signup-company-tagline">Tagline (optional)</label>
                <input id="signup-company-tagline" type="text" value={companyTagline} onChange={(e) => setCompanyTagline(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="signup-company-description">What does your company do? (optional)</label>
                <textarea id="signup-company-description" value={companyDescription} onChange={(e) => setCompanyDescription(e.target.value)} />
              </div>
              {companies.length > 0 && (
                <button type="button" className="link-button" onClick={() => setRegistering(false)}>
                  Never mind — my company is already on Company Hub
                </button>
              )}
            </>
          ) : (
            <>
              <div className="field">
                <label htmlFor="signup-company">Which company do you work for?</label>
                <select id="signup-company" required value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <p className="field-hint">
                  Your company's admin reviews your request and decides your role (employee or manager).
                </p>
              </div>
              <button type="button" className="link-button" onClick={() => setRegistering(true)}>
                My company isn't listed — register it
              </button>
            </>
          )}

          {errorMessage}

          <div className="page-actions" style={{ marginTop: '1.25em' }}>
            <button type="button" className="ghost" onClick={() => { setError(''); setStep(1); }}>
              <ArrowLeft size={15} aria-hidden="true" /> Back
            </button>
            <button type="submit" className="primary" style={{ flex: 1 }}>
              {registering ? 'Submit company for approval' : 'Request to join'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
