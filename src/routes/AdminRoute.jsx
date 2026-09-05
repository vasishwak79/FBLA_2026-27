import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { isSiteAdmin } from '../utils/permissions.js';

/** Requires the logged-in user to be a site admin. Otherwise sends them home. */
export default function AdminRoute() {
  const { currentUser } = useApp();

  if (!isSiteAdmin(currentUser)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
