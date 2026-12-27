import React, { useState } from 'react';
import { isValidEmail } from '../utils/emailService.js';

/** Step 1 of "Forgot password?": say which account it is. `onSend(email)` resolves to { ok, error }. */
export default function RequestResetCodeForm({ initialEmail = '', onSend }) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setBusy(true);
    const result = await onSend(email);
    // On success the page moves to step 2 and this form is gone.
    if (!result.ok) {
      setError(result.error);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="reset-email">Email</label>
        <input
          id="reset-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {error && <p role="alert" className="form-error">{error}</p>}
      <button type="submit" className="primary" disabled={busy} style={{ width: '100%' }}>
        {busy ? 'Sending…' : 'Send me a code'}
      </button>
    </form>
  );
}
