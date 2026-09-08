import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import SignupForm from '../forms/SignupForm.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

export default function SignupPage() {
  const { currentUser, signup } = useApp();
  const [submitted, setSubmitted] = useState(false);

  if (currentUser) return <Navigate to="/" replace />;

  if (submitted) {
    return (
      <div className="auth-shell">
        <ThemeToggle className="auth-theme-toggle" />
        <div className="auth-card card" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.3em' }}>Request submitted 🎉</h1>
          <p>
            Your account is now waiting on a school admin to approve it. Once approved, you'll be
            able to log in with the email and password you just chose.
          </p>
          <Link to="/login">Back to login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-shell">
      <ThemeToggle className="auth-theme-toggle" />
      <div className="auth-card">
        <div className="card">
          <h1 style={{ fontSize: '1.4em' }}>Create your account</h1>
          <p className="subtitle" style={{ color: 'var(--text-muted)' }}>
            Students and advisors both sign up here — an admin approves new accounts before you can log in.
          </p>
          <SignupForm
            onSubmitted={(payload) => {
              const result = signup(payload);
              if (result.ok) setSubmitted(true);
              return result;
            }}
          />
          <p style={{ marginTop: '1.25em', fontSize: '0.9em' }}>
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
