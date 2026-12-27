import React from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { usePasswordReset } from '../hooks/usePasswordReset.js';
import { CODE_LENGTH } from '../utils/passwords.js';
import RequestResetCodeForm from '../forms/RequestResetCodeForm.jsx';
import ResetPasswordForm from '../forms/ResetPasswordForm.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

/** /forgot-password: (1) get a code by email, (2) use it to choose a new password. */
export default function ForgotPasswordPage() {
  const { currentUser } = useApp();
  const { request, sendCode, finish, startOver } = usePasswordReset();
  const navigate = useNavigate();
  const location = useLocation();

  // Signed-in people change their password in Settings instead.
  if (currentUser) return <Navigate to="/settings" replace />;

  const handleFinish = (code, password) => {
    const { email } = request;
    const result = finish(code, password);
    if (result.ok) navigate('/login', { replace: true, state: { passwordChanged: true, email } });
    return result;
  };

  return (
    <div className="auth-shell">
      <ThemeToggle className="auth-theme-toggle" />
      <div className="auth-card">
        <Link to="/login" className="back-link">← Back to log in</Link>
        <div className="card">
          <h1 style={{ fontSize: '1.4em' }}>{request ? 'Choose a new password' : 'Forgot your password?'}</h1>
          <p className="subtitle" style={{ color: 'var(--text-muted)' }}>
            {request
              ? 'Enter your code, then pick a new password.'
              : `Enter your account's email and we'll send you a ${CODE_LENGTH}-digit code.`}
          </p>
          {request ? (
            <ResetPasswordForm
              email={request.email}
              shownCode={request.shownCode}
              onFinish={handleFinish}
              onResend={() => sendCode(request.email)}
              onStartOver={startOver}
            />
          ) : (
            // The address already typed on the log-in page is carried over.
            <RequestResetCodeForm initialEmail={location.state?.email} onSend={sendCode} />
          )}
        </div>
      </div>
    </div>
  );
}
