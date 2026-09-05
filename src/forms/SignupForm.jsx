import React, { useState } from 'react';

export default function SignupForm({ onSubmitted }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const result = onSubmitted({ name, email, password, role, title });
    if (result && !result.ok) setError(result.error);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="signup-name">Full name</label>
        <input id="signup-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="signup-email">School email</label>
        <input
          id="signup-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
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

      <fieldset>
        <legend>I am a...</legend>
        <div className="field-row">
          <label style={{ fontWeight: 400 }}>
            <input
              type="radio"
              name="role"
              value="student"
              checked={role === 'student'}
              onChange={() => setRole('student')}
              style={{ width: 'auto', marginRight: '0.4em' }}
            />
            Student
          </label>
          <label style={{ fontWeight: 400 }}>
            <input
              type="radio"
              name="role"
              value="advisor"
              checked={role === 'advisor'}
              onChange={() => setRole('advisor')}
              style={{ width: 'auto', marginRight: '0.4em' }}
            />
            Staff / Club advisor
          </label>
        </div>
      </fieldset>

      {role === 'advisor' && (
        <div className="field">
          <label htmlFor="signup-title">Title / department (optional)</label>
          <input id="signup-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Science Department" />
        </div>
      )}

      {error && (
        <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.9em' }}>{error}</p>
      )}

      <p className="field-hint">
        New accounts are reviewed by a school admin before you can log in. You'll be notified once approved.
      </p>

      <button type="submit" className="primary" style={{ width: '100%' }}>Create account</button>
    </form>
  );
}
