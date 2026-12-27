import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { firstName } from '../utils/people.js';

export default function LoginForm({ initialEmail = '' }) {
  const { login, pushToast } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    pushToast(`Welcome back, ${firstName(result.user.name)}!`);
    navigate('/');
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      {error && (
        <p role="alert" className="form-error">{error}</p>
      )}

      <button type="submit" className="primary" style={{ width: '100%' }}>Log in</button>
      <p style={{ marginTop: '1em', marginBottom: 0, fontSize: '0.9em' }}>
        <Link to="/forgot-password" state={{ email }}>Forgot password?</Link>
      </p>
    </form>
  );
}
