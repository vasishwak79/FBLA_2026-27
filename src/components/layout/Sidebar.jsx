import React, { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, MessageSquare, MessageCircleQuestion, Users, CalendarDays, DoorOpen, Contact, ShieldCheck, Globe, Inbox,
  Settings, LogOut, X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { isCompanyAdmin, isSuperAdmin } from '../../utils/permissions.js';
import { isWaitingOn } from '../../utils/questions.js';
import BrandMark from '../common/BrandMark.jsx';
import Avatar from '../common/Avatar.jsx';
import { termsFor } from '../../utils/terms.js';
import { countAdminPending, countPendingRegistrations } from '../../utils/pendingCounts.js';
import { unreadMessageCount } from '../../utils/chatReads.js';

/** The app's navigation, in labeled groups. Shared by the header, the phone menu, and the phone tab bar. */
export function useNavSections() {
  const { state, currentUser, companiesById } = useApp();
  const terms = termsFor(companiesById[currentUser.companyId]);

  if (isSuperAdmin(currentUser)) {
    const pendingCompanies = countPendingRegistrations(state.users);
    return [{
      label: 'Platform',
      items: [
        { to: '/', label: 'Overview', Icon: Home, exact: true },
        { to: '/super/companies', label: 'Schools & orgs', Icon: Globe },
        { to: '/super/requests', label: 'Requests', Icon: Inbox, badge: pendingCompanies, badgeLabel: 'pending' },
      ],
    }];
  }

  const questionsWaiting = state.questions.filter((q) => isWaitingOn(q, currentUser)).length;
  const sections = [
    { label: null, items: [{ to: '/', label: 'Home', Icon: Home, exact: true }] },
    {
      label: 'Collaborate',
      items: [
        { to: '/chats', label: 'Chat', Icon: MessageSquare, badge: unreadMessageCount(state, currentUser), badgeLabel: 'unread' },
        { to: '/questions', label: 'Questions', Icon: MessageCircleQuestion, badge: questionsWaiting, badgeLabel: 'waiting on you' },
      ],
    },
    {
      label: 'Organize',
      items: [
        { to: '/teams', label: terms.Groups, Icon: Users },
        { to: '/planner', label: 'Planner', Icon: CalendarDays },
        { to: '/rooms', label: 'Rooms', Icon: DoorOpen },
        { to: '/directory', label: 'People', Icon: Contact },
      ],
    },
  ];
  if (isCompanyAdmin(currentUser)) {
    const pending = countAdminPending(state, currentUser.companyId);
    const total = Object.values(pending).reduce((sum, n) => sum + n, 0);
    sections.push({
      label: 'Manage',
      items: [{ to: '/admin/accounts', match: '/admin', label: 'Admin', Icon: ShieldCheck, badge: total, badgeLabel: 'pending' }],
    });
  }
  return sections;
}

function isNavItemActive(item, pathname) {
  return item.exact ? pathname === item.to : pathname.startsWith(item.match || item.to);
}

/** One navigation link with its icon and optional count. */
export function NavItem({ item, pathname, className = 'nav-link' }) {
  const { to, label, Icon, badge, badgeLabel } = item;
  const active = isNavItemActive(item, pathname);
  return (
    <Link to={to} className={`${className}${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined}>
      <Icon size={18} aria-hidden="true" />
      <span className="nav-label">{label}</span>
      {badge > 0 && (
        <span className="nav-badge" key={badge}>
          <span className="sr-only">, </span>{badge}<span className="sr-only"> {badgeLabel}</span>
        </span>
      )}
    </Link>
  );
}

/**
 * The slide-out menu for phones and narrow windows: logo, the navigation in
 * labeled groups, and the signed-in person's card. On wider screens it is
 * hidden and the header's page links (TopBar.jsx) take its place.
 * `open` / `onClose` are managed by AppShell.
 */
export default function Sidebar({ open, onClose }) {
  const { currentUser, companiesById, logout } = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const sections = useNavSections();
  const closeRef = useRef(null);
  const company = companiesById[currentUser.companyId];

  // When it opens as a menu, move focus into it; Escape closes it.
  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleLogout = () => {
    logout();
    navigate('/'); // back to the public home page
  };

  return (
    <aside id="app-sidebar" className={`app-sidebar${open ? ' is-open' : ''}`} aria-label="Menu">
      <div className="sidebar-top">
        <Link to="/" className="sidebar-brand" aria-label="Commons home">
          <BrandMark subtitle={company ? company.name : 'Platform owner'} />
        </Link>
        <button ref={closeRef} type="button" className="ghost icon-btn sidebar-close" aria-label="Close menu" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="Primary">
        {sections.map((section, index) => {
          const labelId = section.label ? `nav-section-${index}` : undefined;
          return (
            <div key={section.label || index} className="nav-section">
              {section.label && <p className="nav-section-label" id={labelId}>{section.label}</p>}
              <ul aria-labelledby={labelId}>
                {section.items.map((item) => (
                  <li key={item.to}><NavItem item={item} pathname={pathname} /></li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-user">
        <Avatar name={currentUser.name} />
        <div className="sidebar-user-text">
          <strong>{currentUser.name}</strong>
          <span>{currentUser.title || termsFor(company).roles[currentUser.role]}</span>
        </div>
        <Link to="/settings" className="sidebar-icon-link" aria-label="Settings" title="Settings">
          <Settings size={16} aria-hidden="true" />
        </Link>
        <button type="button" className="ghost icon-btn" onClick={handleLogout} aria-label="Log out" title="Log out">
          <LogOut size={16} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
