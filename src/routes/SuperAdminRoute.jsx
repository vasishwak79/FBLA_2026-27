import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { isSuperAdmin } from '../utils/permissions.js';

/** Requires the logged-in user to be the platform's super admin. Otherwise sends them home. */
export default function SuperAdminRoute() {
  const { currentUser } = useApp();

  if (!isSuperAdmin(currentUser)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
