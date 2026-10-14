import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import LandingPage from '../pages/LandingPage.jsx';

/**
 * Gate for everything behind sign-in.
 *  - Signed out at "/": the public home page. Anywhere else: /login.
 *  - Signed in but never set up: first-time setup at /welcome before anything else.
 */
export default function ProtectedRoute() {
  const { currentUser } = useApp();
  const location = useLocation();

  if (!currentUser) {
    if (location.pathname === '/') return <LandingPage />;
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (currentUser.needsOnboarding && location.pathname !== '/welcome') {
    return <Navigate to="/welcome" replace />;
  }

  return <Outlet />;
}
