import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { MIN_PASSWORD_LENGTH, newPasswordProblem } from '../utils/passwords.js';

/** Settings: a signed-in person changes their own password, after proving they know the current one. */
export default function ChangePasswordForm() {
  const { currentUser, changePassword, pushToast } = useApp();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [repeated, setRepeated] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const problem = newPasswordProblem(password, repeated);
    if (problem) {
      setError(problem);
      return;
    }
    const result = changePassword(current, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCurrent('');
    setPassword('');
    setRepeated('');
    setError('');
    pushToast('Password changed. Use the new one next time you log in.');
  };

  return (
    <form onSubmit={handleSubmit} noValidate style={{ maxWidth: '22em' }}>
      {/* Tells password managers which account the new password belongs to. */}
      <input type="text" autoComplete="username" value={currentUser.email} readOnly hidden />

      <div className="field">
        <label htmlFor="change-current">Current password</label>
        <input
          id="change-current"
          type="password"
          autoComplete="current-password"
          required
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="change-new">New password</label>
        <input
          id="change-new"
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
        <label htmlFor="change-repeat">New password again</label>
        <input
          id="change-repeat"
          type="password"
          autoComplete="new-password"
          required
          value={repeated}
          onChange={(e) => setRepeated(e.target.value)}
        />
      </div>

      {error && <p role="alert" className="form-error">{error}</p>}
      <button type="submit" className="primary">Change password</button>
    </form>
  );
}
