import React from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { isSuperAdmin } from '../../utils/permissions.js';
import GlobalSearch from './GlobalSearch.jsx';
import NotificationBell from './NotificationBell.jsx';
import ThemeToggle from '../common/ThemeToggle.jsx';
import BrandMark from '../common/BrandMark.jsx';

/** The toolbar above every page: search, light/dark, and notifications (plus a menu button on phones). */
export default function TopBar({ menuOpen, onOpenMenu }) {
  const { currentUser } = useApp();

  return (
    <header className="app-topbar">
      <button
        type="button"
        className="ghost icon-btn topbar-menu"
        aria-label="Open menu"
        aria-controls="app-sidebar"
        aria-expanded={menuOpen}
        onClick={onOpenMenu}
      >
        <Menu size={18} aria-hidden="true" />
      </button>
      <Link to="/" className="topbar-brand" aria-label="Commons home">
        <BrandMark withName={false} />
      </Link>

      {/* The super admin has no company, so there is nothing for them to search. */}
      {isSuperAdmin(currentUser) ? <span className="topbar-spacer" /> : <GlobalSearch />}

      <div className="topbar-actions">
        <ThemeToggle />
        <NotificationBell />
      </div>
    </header>
  );
}
