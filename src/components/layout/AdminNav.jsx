import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { countAdminPending } from './AppRail.jsx';
import Badge from '../common/Badge.jsx';

const SECTIONS = [
  { to: '/admin/accounts', label: 'Accounts', key: 'accounts' },
  { to: '/admin/teams', label: 'Teams', key: 'teams' },
  { to: '/admin/requests', label: 'Resource requests', key: 'requests' },
  { to: '/admin/rooms', label: 'Rooms', key: 'rooms' },
  { to: '/admin/timeoff', label: 'Time off', key: 'timeoff' },
];

/** Tab strip shared by every company-admin page, with a pending count on each. */
export default function AdminNav() {
  const { state, currentUser } = useApp();
  const pending = countAdminPending(state, currentUser.companyId);

  return (
    <nav className="subnav" aria-label="Company admin sections">
      {SECTIONS.map(({ to, label, key }) => (
        <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'is-active' : '')}>
          {label}
          {pending[key] > 0 && <Badge tone="warning">{pending[key]}</Badge>}
        </NavLink>
      ))}
    </nav>
  );
}
