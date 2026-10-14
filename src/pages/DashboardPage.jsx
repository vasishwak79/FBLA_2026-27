import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, Users, ClipboardList, Globe } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getUserMemberships, isSuperAdmin, isCompanyAdmin } from '../utils/permissions.js';
import { todayISO, formatFriendlyDate, formatTimeRange, sortByDateThenTime } from '../utils/date.js';
import EmptyState from '../components/common/EmptyState.jsx';
import Badge from '../components/common/Badge.jsx';
import Avatar from '../components/common/Avatar.jsx';
import { getTeamIcon } from '../utils/teamIcons.js';

export default function DashboardPage() {
  const { state, currentUser, companiesById, usersById } = useApp();

  if (isSuperAdmin(currentUser)) {
    return <SuperAdminOverview />;
  }

  const isAdmin = isCompanyAdmin(currentUser);
  const companyId = currentUser.companyId;

  const myTeamIds = useMemo(
    () => getUserMemberships(state.memberships, currentUser.id).map((m) => m.teamId),
    [state.memberships, currentUser.id]
  );

  const upcomingTeamEvents = useMemo(() => {
    const today = todayISO();
    return state.events
      .filter((e) => myTeamIds.includes(e.teamId) && e.date >= today)
      .sort((a, b) => sortByDateThenTime(a, b))
      .slice(0, 5);
  }, [state.events, myTeamIds]);

  const upcomingPlannerItems = useMemo(() => {
    const today = todayISO();
    return state.plannerItems
      .filter((p) => p.userId === currentUser.id && !p.done && p.date >= today)
      .sort((a, b) => sortByDateThenTime(a, b))
      .slice(0, 5);
  }, [state.plannerItems, currentUser.id]);

  const myPendingResource = state.resourceRequests.filter(
    (r) => r.requestedBy === currentUser.id && (r.status === 'pending_manager' || r.status === 'pending_admin')
  ).length;

  const adminCounts = {
    accounts: state.users.filter((u) => u.companyId === companyId && u.status === 'pending').length,
    teams: state.teamRequests.filter((r) => r.companyId === companyId && r.status === 'pending').length,
    resource: state.resourceRequests.filter((r) => r.companyId === companyId && r.status === 'pending_admin').length,
    rooms: state.roomBookings.filter((b) => b.companyId === companyId && b.status === 'pending').length,
    timeoff: state.leaveRequests.filter((l) => l.companyId === companyId && l.status === 'pending' && l.approverRole === 'admin').length,
  };

  const myTeams = state.teams.filter((t) => myTeamIds.includes(t.id));
  const outToday = state.leaveRequests.filter((l) => (
    l.companyId === companyId && l.status === 'approved' && l.startDate <= todayISO() && l.endDate >= todayISO()
  ));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome back, {currentUser.name.split(' ')[0]}</h1>
          <p className="subtitle">
            {companiesById[companyId]?.name} · here's what's happening across your teams.
          </p>
        </div>
      </div>

      <div className="grid cols-3" style={{ marginBottom: '1.75em' }}>
        <div className="card stat-card">
          <span className="stat-icon"><Users size={20} aria-hidden="true" /></span>
          <div>
            <div className="stat-value">{myTeamIds.length}</div>
            <div className="stat-label">Teams joined</div>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon"><ClipboardList size={20} aria-hidden="true" /></span>
          <div>
            <div className="stat-value">{myPendingResource}</div>
            <div className="stat-label">My requests in progress</div>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon"><CalendarClock size={20} aria-hidden="true" /></span>
          <div>
            <div className="stat-value">{upcomingPlannerItems.length}</div>
            <div className="stat-label">Upcoming planner items</div>
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="card" style={{ marginBottom: '1.75em' }}>
          <h2 style={{ fontSize: '1.1em' }}>Needs your review</h2>
          <div className="grid cols-3">
            <Link to="/admin/accounts" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Account approvals</p>
              <h3 style={{ margin: '0.2em 0 0' }}>{adminCounts.accounts}</h3>
            </Link>
            <Link to="/admin/teams" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>New team requests</p>
              <h3 style={{ margin: '0.2em 0 0' }}>{adminCounts.teams}</h3>
            </Link>
            <Link to="/admin/requests" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Resource requests</p>
              <h3 style={{ margin: '0.2em 0 0' }}>{adminCounts.resource}</h3>
            </Link>
            <Link to="/admin/rooms" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Room bookings</p>
              <h3 style={{ margin: '0.2em 0 0' }}>{adminCounts.rooms}</h3>
            </Link>
            <Link to="/admin/timeoff" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Manager time off</p>
              <h3 style={{ margin: '0.2em 0 0' }}>{adminCounts.timeoff}</h3>
            </Link>
          </div>
        </div>
      )}

      <div className="grid cols-2" style={{ marginBottom: '1.75em' }}>
        <div>
          <h2 style={{ fontSize: '1.1em' }}>My teams</h2>
          {myTeams.length === 0 ? (
            <EmptyState title="No teams yet" action={<Link to="/teams">Browse teams</Link>} />
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
              {myTeams.map((team) => {
                const TeamIcon = getTeamIcon(team.theme?.icon);
                return (
                  <li key={team.id}>
                    <Link to={`/teams/${team.id}`} className="card person-row" style={{ textDecoration: 'none', color: 'inherit' }}>
                      <span className="team-tile-icon" style={{ background: team.theme?.accent || 'var(--accent)' }} aria-hidden="true">
                        <TeamIcon size={20} />
                      </span>
                      <span>
                        <strong>{team.name}</strong>
                        <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.88em' }}>{team.tagline}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div>
          <h2 style={{ fontSize: '1.1em' }}>Out of office today</h2>
          {outToday.length === 0 ? (
            <EmptyState title="Everyone's in" description="No approved time off today." />
          ) : (
            <ul className="card" style={{ listStyle: 'none', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
              {outToday.map((leave) => (
                <li key={leave.id} className="person-row">
                  <Avatar name={usersById[leave.userId]?.name} size="small" />
                  <span style={{ flex: 1 }}>{usersById[leave.userId]?.name}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85em' }}>back after {formatFriendlyDate(leave.endDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid cols-2">
        <div>
          <h2 style={{ fontSize: '1.1em' }}>Upcoming team events</h2>
          {upcomingTeamEvents.length === 0 ? (
            <EmptyState
              title="No upcoming events"
              description={myTeamIds.length === 0 ? 'Join a team to see its events here.' : 'Nothing scheduled yet — check back soon.'}
              action={myTeamIds.length === 0 ? <Link to="/teams">Browse teams</Link> : null}
            />
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
              {upcomingTeamEvents.map((event) => {
                const team = state.teams.find((t) => t.id === event.teamId);
                return (
                  <li key={event.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5em' }}>
                      <div>
                        <strong>{event.title}</strong>
                        <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.9em' }}>
                          {formatFriendlyDate(event.date)} · {formatTimeRange(event.startTime, event.endTime)} · {event.location}
                        </p>
                      </div>
                      {team && <Badge tone="accent">{team.name}</Badge>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          <h2 style={{ fontSize: '1.1em' }}>Your planner</h2>
          {upcomingPlannerItems.length === 0 ? (
            <EmptyState
              title="Planner is clear"
              description="Nothing due soon."
              action={<Link to="/planner">Open planner</Link>}
            />
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
              {upcomingPlannerItems.map((item) => (
                <li key={item.id} className="card">
                  <strong>{item.title}</strong>
                  <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.9em' }}>
                    {formatFriendlyDate(item.date)}{item.time ? ` · ${item.time}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function SuperAdminOverview() {
  const { state } = useApp();
  const pendingSignups = state.users.filter((u) => u.role === 'company_admin' && u.status === 'pending').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Platform overview</h1>
          <p className="subtitle">You oversee which companies exist on Company Hub — not their internal data.</p>
        </div>
      </div>

      <div className="grid cols-3" style={{ marginBottom: '1.75em' }}>
        <div className="card stat-card">
          <span className="stat-icon"><Globe size={20} aria-hidden="true" /></span>
          <div>
            <div className="stat-value">{state.companies.length}</div>
            <div className="stat-label">Active companies</div>
          </div>
        </div>
        <Link to="/super/requests" className="card" style={{ textDecoration: 'none' }}>
          <ClipboardList size={20} aria-hidden="true" style={{ color: 'var(--accent)' }} />
          <h3 style={{ marginTop: '0.5em' }}>{pendingSignups}</h3>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>Pending company requests</p>
        </Link>
        <div className="card stat-card">
          <span className="stat-icon"><Users size={20} aria-hidden="true" /></span>
          <div>
            <div className="stat-value">{state.users.filter((u) => u.status === 'approved').length}</div>
            <div className="stat-label">Total approved users</div>
          </div>
        </div>
      </div>

      <EmptyState
        title="That's the whole picture, by design"
        description="Each company's teams, resource requests, and chats stay private to that company — you approve companies and accounts, not their day-to-day work."
        action={<Link to="/super/companies">View companies</Link>}
      />
    </div>
  );
}
