import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import LandingPage from '../pages/LandingPage.jsx';
import SessionTimeout from '../components/layout/SessionTimeout.jsx';

/**
 * Gate for everything behind sign-in.
 *  - Signed out at "/": the public home page. Anywhere else: /login.
 *  - Signed in but never set up: first-time setup at /welcome before anything else.
 *  - Signed in: the session time limits apply (components/layout/SessionTimeout.jsx).
 */
export default function ProtectedRoute() {
  const { currentUser, sessionNotice } = useApp();
  const location = useLocation();

  if (!currentUser) {
    // Timed out while the app was closed? Show the log-in page first; it explains what happened.
    if (location.pathname === '/' && !sessionNotice?.redirect) return <LandingPage />;
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (currentUser.needsOnboarding && location.pathname !== '/welcome') {
    return <Navigate to="/welcome" replace />;
  }

  return (
    <>
      <Outlet />
      <SessionTimeout />
    </>
  );
}
