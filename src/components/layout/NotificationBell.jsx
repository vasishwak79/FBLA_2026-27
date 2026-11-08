import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications.js';
import NotificationList from '../notifications/NotificationList.jsx';

const PANEL_LIMIT = 6;

/** The bell in the top bar: an unread count, and a panel of the latest notifications. */
export default function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const [ringing, setRinging] = useState(false);
  const lastUnread = useRef(0);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);
  const { pathname, search } = useLocation();

  // Ring when the unread count goes up (including right after signing in).
  useEffect(() => {
    if (unreadCount > lastUnread.current) setRinging(true);
    lastUnread.current = unreadCount;
  }, [unreadCount]);

  // Close after following a notification to another page.
  useEffect(() => setOpen(false), [pathname]);

  // Opening the page a notification points to counts as reading it.
  useEffect(() => {
    const here = pathname + search;
    const seen = notifications.filter((n) => !n.read && n.link === here).map((n) => n.id);
    if (seen.length > 0) markRead(seen);
  }, [pathname, search, notifications, markRead]);

  // Close on a click outside, or on Escape (focus goes back to the bell).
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
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const recent = notifications.slice(0, PANEL_LIMIT);

  return (
    <div className="notification-bell" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className="ghost icon-btn"
        aria-expanded={open}
        aria-controls="notification-panel"
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        title="Notifications"
        onClick={() => setOpen((value) => !value)}
      >
        <span
          className={`bell-icon${ringing ? ' is-ringing' : ''}`}
          onAnimationEnd={(e) => {
            if (e.animationName === 'bell-ring') setRinging(false);
          }}
        >
          <Bell size={16} aria-hidden="true" />
        </span>
        {unreadCount > 0 && (
          <span className="bell-badge" aria-hidden="true" key={unreadCount}>{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {open && (
        <div className="notification-panel" id="notification-panel" role="region" aria-labelledby="notification-panel-heading">
          <div className="notification-panel-header">
            <h2 id="notification-panel-heading">Notifications</h2>
            {unreadCount > 0 && (
              <button type="button" className="ghost small" onClick={markAllRead}>
                <CheckCheck size={14} aria-hidden="true" /> Mark all read
              </button>
            )}
          </div>
          {recent.length === 0 ? (
            <p className="notification-empty">You're all caught up.</p>
          ) : (
            <NotificationList notifications={recent} onOpen={(n) => markRead([n.id])} />
          )}
          <Link to="/notifications" className="notification-panel-footer">See all notifications</Link>
        </div>
      )}
    </div>
  );
}
