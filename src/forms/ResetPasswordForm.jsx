import React, { useState } from 'react';
import { CODE_LENGTH, CODE_MINUTES, MIN_PASSWORD_LENGTH, newPasswordProblem } from '../utils/passwords.js';

/**
 * Step 2 of "Forgot password?": the code and a new password.
 *  - `email` is the account; `shownCode` is set when the code couldn't be emailed;
 *  - `onFinish(code, password)` returns { ok, error };
 *  - `onResend()` resolves to { ok, error }.
 */
export default function ResetPasswordForm({ email, shownCode, onFinish, onResend, onStartOver }) {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [repeated, setRepeated] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setNotice('');
    if (!code.trim()) {
      setError(`Enter the ${CODE_LENGTH}-digit code.`);
      return;
    }
    // Checked before the code, so a mistyped password doesn't use up a try.
    const problem = newPasswordProblem(password, repeated);
    if (problem) {
      setError(problem);
      return;
    }
    const result = onFinish(code, password);
    if (!result.ok) setError(result.error);
  };

  const handleResend = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    const result = await onResend();
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCode('');
    setNotice('New code sent. The old one no longer works.');
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {shownCode ? (
        <p className="auth-notice" role="status">
          This account can't get email in this demo, so here is the code it would have been sent: <strong>{shownCode}</strong>
        </p>
      ) : (
        <p className="auth-notice" role="status">
          We emailed a code to <strong style={{ overflowWrap: 'anywhere' }}>{email}</strong>. It works for {CODE_MINUTES} minutes.
          Check your spam folder too, and keep this page open.
        </p>
      )}

      {/* Tells password managers which account the new password belongs to. */}
      <input type="text" autoComplete="username" value={email} readOnly hidden />

      <div className="field">
        <label htmlFor="reset-code">{CODE_LENGTH}-digit code</label>
        <input
          id="reset-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="reset-password">New password</label>
        <input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <p className="field-hint">At least {MIN_PASSWORD_LENGTH} characters.</p>
      </div>
      <div className="field">
        <label htmlFor="reset-repeat">New password again</label>
        <input
          id="reset-repeat"
          type="password"
          autoComplete="new-password"
          required
          value={repeated}
          onChange={(e) => setRepeated(e.target.value)}
        />
      </div>

      {error && <p role="alert" className="form-error">{error}</p>}
      {notice && <p role="status" className="field-hint">{notice}</p>}

      <button type="submit" className="primary" style={{ width: '100%' }}>Set new password</button>
      <p style={{ marginTop: '1em', fontSize: '0.9em' }}>
        <button type="button" className="link-button" disabled={busy} onClick={handleResend}>
          {busy ? 'Sending…' : 'Send a new code'}
        </button>
        {' · '}
        <button type="button" className="link-button" disabled={busy} onClick={onStartOver}>Use a different email</button>
      </p>
    </form>
  );
}
