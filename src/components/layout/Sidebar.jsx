import React, { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, CalendarClock, DoorOpen, Users, ShieldCheck,
  UserCheck, ClipboardList, Building2, LogOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { getUserMemberships } from '../../utils/permissions.js';
import { getClubIcon } from '../../utils/clubIcons.js';
import Badge from '../common/Badge.jsx';

export default function Sidebar({ isOpen, onNavigate }) {
  const { state, currentUser, logout } = useApp();

  const myClubs = useMemo(() => {
    if (!currentUser) return [];
    const memberships = getUserMemberships(state.memberships, currentUser.id);
    return memberships
      .map((m) => ({ club: state.clubs.find((c) => c.id === m.clubId), role: m.role }))
      .filter((entry) => entry.club);
  }, [state.memberships, state.clubs, currentUser]);

  const pendingAccounts = state.users.filter((u) => u.status === 'pending').length;
  const pendingClubRequests = state.clubRequests.filter((r) => r.status === 'pending').length;
  const pendingEquipment = state.equipmentRequests.filter((r) => r.status === 'pending_admin').length;
  const pendingRoomBookings = state.roomBookings.filter((b) => b.status === 'pending').length;

  const linkClass = ({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`;

  return (
    <nav
      id="primary-nav"
      className={`app-sidebar${isOpen ? ' is-open' : ''}`}
      aria-label="Primary"
    >
      <div className="sidebar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">CH</span>
          <span>Club Hub</span>
        </div>

        <ul className="nav-list">
          <li>
            <NavLink to="/" end className={linkClass} onClick={onNavigate}>
              <LayoutDashboard size={17} aria-hidden="true" /> Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/planner" className={linkClass} onClick={onNavigate}>
              <CalendarClock size={17} aria-hidden="true" /> My Planner
            </NavLink>
          </li>
          <li>
            <NavLink to="/rooms" className={linkClass} onClick={onNavigate}>
              <DoorOpen size={17} aria-hidden="true" /> Room Booking
            </NavLink>
          </li>
          <li>
            <NavLink to="/clubs" className={linkClass} onClick={onNavigate}>
              <Users size={17} aria-hidden="true" /> Browse Clubs
            </NavLink>
          </li>
        </ul>

        {myClubs.length > 0 && (
          <div className="nav-section">
            <span className="nav-section-label">My Clubs</span>
            <ul className="nav-list">
              {myClubs.map(({ club, role }) => {
                const ClubIcon = getClubIcon(club.theme?.icon);
                return (
                  <li key={club.id}>
                    <NavLink to={`/clubs/${club.id}`} className={linkClass} onClick={onNavigate}>
                      <ClubIcon size={16} aria-hidden="true" style={{ color: club.theme?.accent }} />
                      <span className="nav-link-text">{club.name}</span>
                      {role !== 'member' && <Badge tone={role === 'advisor' ? 'accent' : 'info'}>{role}</Badge>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {currentUser?.role === 'admin' && (
          <div className="nav-section">
            <span className="nav-section-label">Administration</span>
            <ul className="nav-list">
              <li>
                <NavLink to="/admin/accounts" className={linkClass} onClick={onNavigate}>
                  <UserCheck size={17} aria-hidden="true" />
                  <span className="nav-link-text">Account Approvals</span>
                  {pendingAccounts > 0 && <Badge tone="warning">{pendingAccounts}</Badge>}
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/clubs" className={linkClass} onClick={onNavigate}>
                  <ShieldCheck size={17} aria-hidden="true" />
                  <span className="nav-link-text">Club Approvals</span>
                  {pendingClubRequests > 0 && <Badge tone="warning">{pendingClubRequests}</Badge>}
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/requests" className={linkClass} onClick={onNavigate}>
                  <ClipboardList size={17} aria-hidden="true" />
                  <span className="nav-link-text">Equipment Requests</span>
                  {pendingEquipment > 0 && <Badge tone="warning">{pendingEquipment}</Badge>}
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/rooms" className={linkClass} onClick={onNavigate}>
                  <Building2 size={17} aria-hidden="true" />
                  <span className="nav-link-text">Rooms &amp; Bookings</span>
                  {pendingRoomBookings > 0 && <Badge tone="warning">{pendingRoomBookings}</Badge>}
                </NavLink>
              </li>
            </ul>
          </div>
        )}

        {currentUser && (
          <div className="sidebar-footer">
            <div className="me">
              <div className="me-name">{currentUser.name}</div>
              <div className="me-role">{currentUser.title || currentUser.role}</div>
            </div>
            <button type="button" className="ghost small" onClick={logout}>
              <LogOut size={15} aria-hidden="true" />
              <span className="sr-only">Log out</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
