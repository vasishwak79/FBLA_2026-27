import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import LoginForm from '../forms/LoginForm.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@clubhub.edu', password: 'admin123' },
  { label: 'Advisor (Robotics)', email: 'rivera@clubhub.edu', password: 'advisor123' },
  { label: 'Advisor (FBLA)', email: 'chen@clubhub.edu', password: 'advisor123' },
  { label: 'Student (officer)', email: 'ava@clubhub.edu', password: 'student123' },
  { label: 'Student (member)', email: 'marcus@clubhub.edu', password: 'student123' },
];

export default function LoginPage() {
  const { currentUser } = useApp();
  if (currentUser) return <Navigate to="/" replace />;

  return (
    <div className="auth-shell">
      <ThemeToggle className="auth-theme-toggle" />
      <div className="auth-card">
        <div className="card">
          <h1 style={{ fontSize: '1.4em' }}>Welcome to Club Hub</h1>
          <p className="subtitle" style={{ color: 'var(--text-muted)' }}>
            Log in to see your clubs, calendars, and requests.
          </p>
          <LoginForm />
          <p style={{ marginTop: '1.25em', fontSize: '0.9em' }}>
            New here? <Link to="/signup">Create an account</Link>
          </p>
        </div>

        <details className="card" style={{ marginTop: '1em' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Demo accounts (for judges)</summary>
          <ul style={{ margin: '0.75em 0 0', paddingLeft: '1.1em', fontSize: '0.88em' }}>
            {DEMO_ACCOUNTS.map((a) => (
              <li key={a.email}>
                <strong>{a.label}:</strong> {a.email} / {a.password}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
}
