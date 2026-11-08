import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import SignupForm from '../forms/SignupForm.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';
import { APP_NAME, isSchool } from '../utils/terms.js';

export default function SignupPage() {
  const { state, currentUser, signup } = useApp();
  const [submitted, setSubmitted] = useState(null);

  // Students who join with a school code are signed in right away; first-time setup comes next.
  if (currentUser) return <Navigate to="/" replace />;

  if (submitted) {
    return (
      <div className="auth-shell">
        <ThemeToggle className="auth-theme-toggle" />
        <div className="auth-card card" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.3em' }}>Request submitted</h1>
          <p>
            {submitted === 'register'
              ? `${APP_NAME}'s platform owner reviews new schools and organizations. Once it's approved, log in with the email and password you just chose.`
              : 'Your account is waiting on approval. Once it\'s approved, log in with the email and password you just chose.'}
            {' '}We'll walk you through a short setup the first time.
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
        <Link to="/" className="back-link">← {APP_NAME} home</Link>
        <div className="card">
          <h1 style={{ fontSize: '1.4em' }}>Create your account</h1>
          <p className="subtitle" style={{ color: 'var(--text-muted)' }}>
            Tell us who you are, then join your school or organization.
          </p>
          <SignupForm
            organizations={state.companies.filter((c) => !isSchool(c))}
            onSubmitted={(payload) => {
              const result = signup(payload);
              if (result.ok && !result.joined) setSubmitted(payload.proposedCompany ? 'register' : 'join');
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
