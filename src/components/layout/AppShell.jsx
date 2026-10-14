import React from 'react';
import { Outlet } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { useReminderDigestOnOpen } from '../../hooks/useReminders.js';
import TopBar from './TopBar.jsx';
import AppRail from './AppRail.jsx';
import ToastRegion from '../common/ToastRegion.jsx';

/** The signed-in frame: header on top, app rail on the left (bottom on phones), page content beside it. */
export default function AppShell() {
  const { toasts, dismissToast } = useApp();
  useReminderDigestOnOpen();

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <TopBar />
      <AppRail />
      <main className="app-main" id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <ToastRegion toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
