import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home, MessageSquare, Users, CalendarDays, DoorOpen, Contact, ShieldCheck, Globe, Inbox,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { isCompanyAdmin, isSuperAdmin } from '../../utils/permissions.js';

/** Count everything waiting on this company's admin, for the rail badge. */
export function countAdminPending(state, companyId) {
  return {
    accounts: state.users.filter((u) => u.companyId === companyId && u.status === 'pending').length,
    teams: state.teamRequests.filter((r) => r.companyId === companyId && r.status === 'pending').length,
    requests: state.resourceRequests.filter((r) => r.companyId === companyId && r.status === 'pending_admin').length,
    rooms: state.roomBookings.filter((b) => b.companyId === companyId && b.status === 'pending').length,
    timeoff: state.leaveRequests.filter((l) => l.companyId === companyId && l.status === 'pending' && l.approverRole === 'admin').length,
  };
}

export default function AppRail() {
  const { state, currentUser } = useApp();
  const { pathname } = useLocation();

  let items;
  if (isSuperAdmin(currentUser)) {
    const pendingCompanies = state.users.filter((u) => u.role === 'company_admin' && u.status === 'pending').length;
    items = [
      { to: '/', label: 'Overview', Icon: Home, exact: true },
      { to: '/super/companies', label: 'Companies', Icon: Globe },
      { to: '/super/requests', label: 'Requests', Icon: Inbox, badge: pendingCompanies },
    ];
  } else {
    items = [
      { to: '/', label: 'Home', Icon: Home, exact: true },
      { to: '/chats', label: 'Chat', Icon: MessageSquare },
      { to: '/teams', label: 'Teams', Icon: Users },
      { to: '/planner', label: 'Planner', Icon: CalendarDays },
      { to: '/rooms', label: 'Rooms', Icon: DoorOpen },
      { to: '/directory', label: 'People', Icon: Contact },
    ];
    if (isCompanyAdmin(currentUser)) {
      const pending = countAdminPending(state, currentUser.companyId);
      const total = Object.values(pending).reduce((sum, n) => sum + n, 0);
      items.push({ to: '/admin/accounts', match: '/admin', label: 'Admin', Icon: ShieldCheck, badge: total });
    }
  }

  return (
    <nav className="app-rail" aria-label="Primary">
      <ul>
        {items.map(({ to, match, label, Icon, exact, badge }) => {
          const prefix = match || to;
          const isActive = exact ? pathname === to : pathname.startsWith(prefix);
          return (
            <li key={to}>
              <Link to={to} className={`rail-link${isActive ? ' is-active' : ''}`} aria-current={isActive ? 'page' : undefined}>
                <Icon size={20} aria-hidden="true" />
                <span>{label}</span>
                {badge > 0 && (
                  <span className="rail-badge">
                    {badge}<span className="sr-only"> pending</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
