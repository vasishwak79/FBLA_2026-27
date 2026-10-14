import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import SignupForm from '../forms/SignupForm.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

export default function SignupPage() {
  const { state, currentUser, signup } = useApp();
  const [submitted, setSubmitted] = useState(false);

  if (currentUser) return <Navigate to="/" replace />;

  if (submitted) {
    return (
      <div className="auth-shell">
        <ThemeToggle className="auth-theme-toggle" />
        <div className="auth-card card" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.3em' }}>Request submitted</h1>
          <p>
            Your account is waiting on approval. Once it's approved, log in with the email and password
            you just chose — we'll walk you through a short setup the first time.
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
        <Link to="/" className="back-link">← Company Hub home</Link>
        <div className="card">
          <h1 style={{ fontSize: '1.4em' }}>Create your account</h1>
          <p className="subtitle" style={{ color: 'var(--text-muted)' }}>
            Tell us who you are and where you work. Your company's admin approves your account and sets
            your role.
          </p>
          <SignupForm
            companies={state.companies}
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
