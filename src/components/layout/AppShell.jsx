import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import Sidebar from './Sidebar.jsx';
import ToastRegion from '../common/ToastRegion.jsx';

export default function AppShell() {
  const { toasts, dismissToast } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <div className="app-topbar">
        <span className="brand"><span className="brand-mark" aria-hidden="true">CH</span> Club Hub</span>
        <button
          type="button"
          className="icon-btn ghost"
          aria-expanded={mobileNavOpen}
          aria-controls="primary-nav"
          onClick={() => setMobileNavOpen((v) => !v)}
        >
          {mobileNavOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          <span className="sr-only">Toggle navigation menu</span>
        </button>
      </div>

      <Sidebar isOpen={mobileNavOpen} onNavigate={() => setMobileNavOpen(false)} />

      <main className="app-main" id="main-content" tabIndex={-1}>
        <Outlet />
      </main>

      <ToastRegion toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
