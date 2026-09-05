import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AdminRoute from './routes/AdminRoute.jsx';
import AppShell from './components/layout/AppShell.jsx';

import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PersonalPlannerPage from './pages/PersonalPlannerPage.jsx';
import RoomBookingPage from './pages/RoomBookingPage.jsx';
import ClubsListPage from './pages/ClubsListPage.jsx';
import ClubDetailPage from './pages/ClubDetailPage.jsx';
import AdminAccountsPage from './pages/AdminAccountsPage.jsx';
import AdminClubApprovalsPage from './pages/AdminClubApprovalsPage.jsx';
import AdminEquipmentRequestsPage from './pages/AdminEquipmentRequestsPage.jsx';
import AdminRoomsPage from './pages/AdminRoomsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="planner" element={<PersonalPlannerPage />} />
          <Route path="rooms" element={<RoomBookingPage />} />
          <Route path="clubs" element={<ClubsListPage />} />
          <Route path="clubs/:clubId" element={<ClubDetailPage />} />

          <Route element={<AdminRoute />}>
            <Route path="admin/accounts" element={<AdminAccountsPage />} />
            <Route path="admin/clubs" element={<AdminClubApprovalsPage />} />
            <Route path="admin/requests" element={<AdminEquipmentRequestsPage />} />
            <Route path="admin/rooms" element={<AdminRoomsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
