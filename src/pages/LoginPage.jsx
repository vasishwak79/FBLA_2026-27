import React, { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import LoginForm from '../forms/LoginForm.jsx';
import { DEMO_PASSWORD, PRESENTER } from '../data/seedData.js';
import ThemeToggle from '../components/common/ThemeToggle.jsx';
import { describeSignOut } from '../utils/session.js';

const DEMO_ACCOUNTS = [
  { label: 'Super Admin (platform owner)', email: 'owner@companyhub.example' },
  { label: 'Company Admin, Acme Robotics', email: 'maya.thompson@acmerobotics.example' },
  { label: 'Company Admin, Acme (presenter, gets notification emails)', email: PRESENTER.email },
  { label: 'Manager, Acme Engineering', email: 'daniel.kim@acmerobotics.example' },
  { label: 'Employee and team lead, Acme', email: 'sofia.ramirez@acmerobotics.example' },
  { label: 'Employee, Acme', email: 'ethan.brooks@acmerobotics.example' },
  { label: 'Company Admin, Nova Marketing', email: 'olivia.bennett@novamarketing.example' },
  { label: 'Manager, Nova Marketing', email: 'ryan.foster@novamarketing.example' },
];

const SCHOOL_DEMO_ACCOUNTS = [
  { label: 'School Admin, Lincoln High', email: 'angela.ruiz@lincolnhs.example' },
  { label: 'Teacher, FBLA and Art Club advisor', email: 'marcus.lee@lincolnhs.example' },
  { label: 'Teacher, Robotics Club advisor', email: 'priya.shah@lincolnhs.example' },
  { label: 'Student, FBLA officer', email: 'ava.johnson@lincolnhs.example' },
  { label: 'Student (applied to Robotics)', email: 'liam.chen@lincolnhs.example' },
];

export default function LoginPage() {
  const { currentUser, sessionNotice, acknowledgeSessionNotice } = useApp();
  // Set when someone arrives from "Forgot password?" with a new password (ForgotPasswordPage).
  const { passwordChanged, email } = useLocation().state || {};
  useEffect(() => {
    acknowledgeSessionNotice();
  }, [acknowledgeSessionNotice]);
  if (currentUser) return <Navigate to="/" replace />;

  return (
    <div className="auth-shell">
      <ThemeToggle className="auth-theme-toggle" />
      <div className="auth-card">
        <Link to="/" className="back-link">← Commons home</Link>
        <div className="card">
          <h1 style={{ fontSize: '1.4em' }}>Welcome to Commons</h1>
          <p className="subtitle" style={{ color: 'var(--text-muted)' }}>
            Log in to see your clubs or teams, calendars, and requests.
          </p>
          {sessionNotice && (
            <p className="auth-notice" role="status">{describeSignOut(sessionNotice)}</p>
          )}
          {passwordChanged && !sessionNotice && (
            <p className="auth-notice" role="status">Password changed. Log in with your new one.</p>
          )}
          <LoginForm initialEmail={email} />
          <p style={{ marginTop: '1.25em', fontSize: '0.9em' }}>
            New here? <Link to="/signup">Create an account</Link>
          </p>
        </div>

        <details className="card" style={{ marginTop: '1em' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Demo accounts (for judges)</summary>
          <p style={{ margin: '0.75em 0 0.4em', fontSize: '0.88em' }}>
            Every demo account uses the password <strong>{DEMO_PASSWORD}</strong>.
          </p>
          <h2 className="demo-heading">Organizations</h2>
          <ul style={{ margin: 0, paddingLeft: '1.1em', fontSize: '0.88em', overflowWrap: 'anywhere' }}>
            {DEMO_ACCOUNTS.map((a) => (
              <li key={a.email}>
                <strong>{a.label}:</strong> {a.email}
              </li>
            ))}
          </ul>
          <h2 className="demo-heading">School (Lincoln High, school code LIONS-26)</h2>
          <ul style={{ margin: 0, paddingLeft: '1.1em', fontSize: '0.88em', overflowWrap: 'anywhere' }}>
            {SCHOOL_DEMO_ACCOUNTS.map((a) => (
              <li key={a.email}>
                <strong>{a.label}:</strong> {a.email}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
}
