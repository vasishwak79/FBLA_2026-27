import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import LoginForm from '../forms/LoginForm.jsx';
import { DEMO_PASSWORD } from '../data/seedData.js';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

const DEMO_ACCOUNTS = [
  { label: 'Super Admin (platform owner)', email: 'owner@companyhub.example' },
  { label: 'Company Admin, Acme Robotics', email: 'maya.thompson@acmerobotics.example' },
  { label: 'Manager, Acme Engineering', email: 'daniel.kim@acmerobotics.example' },
  { label: 'Employee and team lead, Acme', email: 'sofia.ramirez@acmerobotics.example' },
  { label: 'Employee, Acme', email: 'ethan.brooks@acmerobotics.example' },
  { label: 'Company Admin, Nova Marketing', email: 'olivia.bennett@novamarketing.example' },
  { label: 'Manager, Nova Marketing', email: 'ryan.foster@novamarketing.example' },
];

export default function LoginPage() {
  const { currentUser } = useApp();
  if (currentUser) return <Navigate to="/" replace />;

  return (
    <div className="auth-shell">
      <ThemeToggle className="auth-theme-toggle" />
      <div className="auth-card">
        <Link to="/" className="back-link">← Company Hub home</Link>
        <div className="card">
          <h1 style={{ fontSize: '1.4em' }}>Welcome to Company Hub</h1>
          <p className="subtitle" style={{ color: 'var(--text-muted)' }}>
            Log in to see your teams, calendars, and requests.
          </p>
          <LoginForm />
          <p style={{ marginTop: '1.25em', fontSize: '0.9em' }}>
            New here? <Link to="/signup">Create an account</Link>
          </p>
        </div>

        <details className="card" style={{ marginTop: '1em' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Demo accounts (for judges)</summary>
          <p style={{ margin: '0.75em 0 0.4em', fontSize: '0.88em' }}>
            Every demo account uses the password <strong>{DEMO_PASSWORD}</strong>.
          </p>
          <ul style={{ margin: 0, paddingLeft: '1.1em', fontSize: '0.88em', overflowWrap: 'anywhere' }}>
            {DEMO_ACCOUNTS.map((a) => (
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
