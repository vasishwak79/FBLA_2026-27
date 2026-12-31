import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, ChevronDown, Settings, LogOut } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { isSuperAdmin } from '../../utils/permissions.js';
import { termsFor } from '../../utils/terms.js';
import { firstName } from '../../utils/people.js';
import { useNavSections, NavItem } from './Sidebar.jsx';
import GlobalSearch from './GlobalSearch.jsx';
import NotificationBell from './NotificationBell.jsx';
import ThemeToggle from '../common/ThemeToggle.jsx';
import BrandMark from '../common/BrandMark.jsx';
import Avatar from '../common/Avatar.jsx';

/**
 * The header across the top of every signed-in page.
 *  Row 1: logo, search, light/dark, notifications, and your profile menu.
 *  Row 2: the page links.
 * On phones the page links move into the slide-out menu (components/layout/Sidebar.jsx),
 * opened with the menu button.
 */
export default function TopBar({ menuOpen, onOpenMenu }) {
  const { currentUser, companiesById } = useApp();
  const { pathname } = useLocation();
  const items = useNavSections().flatMap((section) => section.items);
  const company = companiesById[currentUser.companyId];

  return (
    <header className="app-topbar">
      <div className="topbar-main">
        <button
          type="button"
          className="ghost icon-btn topbar-menu"
          aria-label="Open menu"
          aria-controls="app-sidebar"
          aria-expanded={menuOpen}
          onClick={onOpenMenu}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <Link to="/" className="topbar-brand" aria-label="Commons home">
          <BrandMark subtitle={company ? company.name : 'Platform owner'} />
        </Link>

        {/* The super admin has no company, so there is nothing for them to search. */}
        {isSuperAdmin(currentUser) ? <span className="topbar-spacer" /> : <GlobalSearch />}

        <div className="topbar-actions">
          <ThemeToggle />
          <NotificationBell />
          <UserMenu />
        </div>
      </div>

      <nav className="topbar-nav" aria-label="Primary">
        <ul>
          {items.map((item) => (
            <li key={item.to}><NavItem item={item} pathname={pathname} className="header-link" /></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

/** Your name and avatar in the header; opens a small panel with Settings and Log out. */
function UserMenu() {
  const { currentUser, companiesById, logout } = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);
  const company = companiesById[currentUser.companyId];
  const role = currentUser.title || termsFor(company).roles[currentUser.role];

  // Close after moving to another page.
  useEffect(() => setOpen(false), [pathname]);

  // Close on a click outside, or on Escape (focus goes back to the button).
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleLogout = () => {
    logout();
    navigate('/'); // back to the public home page
  };

  return (
    <div className="user-menu" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className="user-menu-button"
        aria-expanded={open}
        aria-controls="user-menu-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <Avatar name={currentUser.name} />
        <span className="user-menu-name">{firstName(currentUser.name)}</span>
        <ChevronDown size={16} aria-hidden="true" />
        <span className="sr-only">: account menu</span>
      </button>

      {open && (
        <div id="user-menu-panel" className="user-menu-panel">
          <div className="user-menu-head">
            <Avatar name={currentUser.name} size="large" />
            <div>
              <strong>{currentUser.name}</strong>
              <span>{role}</span>
              {company && <span>{company.name}</span>}
            </div>
          </div>
          <Link to="/settings" className="user-menu-item">
            <Settings size={16} aria-hidden="true" /> Settings
          </Link>
          <button type="button" className="user-menu-item" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
