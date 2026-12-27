import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import CompanyAdminRoute from './routes/CompanyAdminRoute.jsx';
import SuperAdminRoute from './routes/SuperAdminRoute.jsx';
import AppShell from './components/layout/AppShell.jsx';

import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PersonalPlannerPage from './pages/PersonalPlannerPage.jsx';
import RoomBookingPage from './pages/RoomBookingPage.jsx';
import TeamsListPage from './pages/TeamsListPage.jsx';
import TeamDetailPage from './pages/TeamDetailPage.jsx';
import ChatsPage from './pages/ChatsPage.jsx';
import CompanyDirectoryPage from './pages/CompanyDirectoryPage.jsx';
import AdminAccountsPage from './pages/AdminAccountsPage.jsx';
import AdminTeamApprovalsPage from './pages/AdminTeamApprovalsPage.jsx';
import AdminResourceRequestsPage from './pages/AdminResourceRequestsPage.jsx';
import AdminRoomsPage from './pages/AdminRoomsPage.jsx';
import AdminLeavePage from './pages/AdminLeavePage.jsx';
import SuperAdminCompaniesPage from './pages/SuperAdminCompaniesPage.jsx';
import SuperAdminCompanyRequestsPage from './pages/SuperAdminCompanyRequestsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import QuestionsPage from './pages/QuestionsPage.jsx';
import QuestionDetailPage from './pages/QuestionDetailPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import OnboardingPage from './pages/OnboardingPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="welcome" element={<OnboardingPage />} />
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="planner" element={<PersonalPlannerPage />} />
          <Route path="rooms" element={<RoomBookingPage />} />
          <Route path="teams" element={<TeamsListPage />} />
          <Route path="teams/:teamId" element={<TeamDetailPage />} />
          <Route path="directory" element={<CompanyDirectoryPage />} />
          <Route path="chats" element={<ChatsPage />} />
          <Route path="chats/:groupId" element={<ChatsPage />} />
          <Route path="questions" element={<QuestionsPage />} />
          <Route path="questions/:questionId" element={<QuestionDetailPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<SettingsPage />} />

          <Route element={<CompanyAdminRoute />}>
            <Route path="admin/accounts" element={<AdminAccountsPage />} />
            <Route path="admin/teams" element={<AdminTeamApprovalsPage />} />
            <Route path="admin/requests" element={<AdminResourceRequestsPage />} />
            <Route path="admin/rooms" element={<AdminRoomsPage />} />
            <Route path="admin/timeoff" element={<AdminLeavePage />} />
          </Route>

          <Route element={<SuperAdminRoute />}>
            <Route path="super/companies" element={<SuperAdminCompaniesPage />} />
            <Route path="super/requests" element={<SuperAdminCompanyRequestsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
