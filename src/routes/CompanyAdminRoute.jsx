import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { isCompanyAdmin } from '../utils/permissions.js';
import AdminNav from '../components/layout/AdminNav.jsx';

/** Requires the logged-in user to be their company's admin, and frames admin pages with their shared tab strip. */
export default function CompanyAdminRoute() {
  const { currentUser } = useApp();

  if (!isCompanyAdmin(currentUser)) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <AdminNav />
      <Outlet />
    </>
  );
}
