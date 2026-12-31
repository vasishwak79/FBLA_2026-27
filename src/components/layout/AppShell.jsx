import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { useReminderDigestOnOpen } from '../../hooks/useReminders.js';
import Sidebar from './Sidebar.jsx';
import TopBar from './TopBar.jsx';
import MobileTabBar from './MobileTabBar.jsx';
import ToastRegion from '../common/ToastRegion.jsx';
import AssistantWidget from '../assistant/AssistantWidget.jsx';

/**
 * The signed-in frame: a header across the top (TopBar), with the page below it.
 * On phones the header's links move into a slide-out menu (Sidebar) and a tab
 * bar floats at the bottom.
 */
export default function AppShell() {
  const { toasts, dismissToast } = useApp();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const contentRef = useRef(null);
  const openerRef = useRef(null);
  const returnFocus = useRef(false);
  useReminderDigestOnOpen();

  const openMenu = useCallback((e) => {
    openerRef.current = e?.currentTarget || null;
    setMenuOpen(true);
  }, []);
  // Closing with the X, Escape, or the backdrop puts focus back on the button that opened it.
  const closeMenu = useCallback(() => {
    returnFocus.current = true;
    setMenuOpen(false);
  }, []);

  // Following a link in the menu closes it (focus then belongs to the new page).
  useEffect(() => setMenuOpen(false), [pathname]);

  // While the menu is open, the page behind it can't be reached by keyboard or screen reader.
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    if (menuOpen) {
      content.setAttribute('inert', '');
      return;
    }
    content.removeAttribute('inert');
    if (returnFocus.current) openerRef.current?.focus();
    returnFocus.current = false;
  }, [menuOpen]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Sidebar open={menuOpen} onClose={closeMenu} />
      {menuOpen && <div className="sidebar-backdrop" onClick={closeMenu} aria-hidden="true" />}

      <div className="app-content" ref={contentRef}>
        <TopBar menuOpen={menuOpen} onOpenMenu={openMenu} />
        <main className="app-main" id="main-content" tabIndex={-1}>
          {/* Keyed by path so each page fades in when you navigate to it. */}
          <div key={pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
        <MobileTabBar menuOpen={menuOpen} onOpenMenu={openMenu} />
      </div>

      <ToastRegion toasts={toasts} onDismiss={dismissToast} />
      <AssistantWidget />
    </div>
  );
}
