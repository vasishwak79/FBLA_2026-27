import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { countAdminPending } from '../../utils/pendingCounts.js';
import Badge from '../common/Badge.jsx';
import { useTerms } from '../../hooks/useTerms.js';

const SECTIONS = [
  { to: '/admin/accounts', label: 'Accounts', key: 'accounts' },
  { to: '/admin/teams', label: 'Teams', key: 'teams', groupLabel: true },
  { to: '/admin/requests', label: 'Resource requests', key: 'requests' },
  { to: '/admin/rooms', label: 'Rooms', key: 'rooms' },
  { to: '/admin/timeoff', label: 'Time off', key: 'timeoff', workplaceOnly: true },
];

/** Tab strip shared by every company-admin page, with a pending count on each. */
export default function AdminNav() {
  const { state, currentUser } = useApp();
  const terms = useTerms();
  const sections = SECTIONS.filter((s) => !(s.workplaceOnly && terms.kind === 'school'));
  const pending = countAdminPending(state, currentUser.companyId);

  return (
    <nav className="subnav" aria-label="Company admin sections">
      {sections.map(({ to, label, key, groupLabel }) => (
        <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'is-active' : '')}>
          {groupLabel ? terms.Groups : label}
          {pending[key] > 0 && <Badge tone="warning">{pending[key]}</Badge>}
        </NavLink>
      ))}
    </nav>
  );
}
