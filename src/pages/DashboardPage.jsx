import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, Users, ClipboardList, DoorOpen } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getUserMemberships } from '../utils/permissions.js';
import { todayISO, formatFriendlyDate, formatTimeRange, sortByDateThenTime } from '../utils/date.js';
import EmptyState from '../components/common/EmptyState.jsx';
import Badge from '../components/common/Badge.jsx';

export default function DashboardPage() {
  const { state, currentUser } = useApp();
  const isAdmin = currentUser.role === 'admin';

  const myClubIds = useMemo(
    () => getUserMemberships(state.memberships, currentUser.id).map((m) => m.clubId),
    [state.memberships, currentUser.id]
  );

  const upcomingClubEvents = useMemo(() => {
    const today = todayISO();
    return state.events
      .filter((e) => myClubIds.includes(e.clubId) && e.date >= today)
      .sort((a, b) => sortByDateThenTime(a, b))
      .slice(0, 5);
  }, [state.events, myClubIds]);

  const upcomingPlannerItems = useMemo(() => {
    const today = todayISO();
    return state.plannerItems
      .filter((p) => p.userId === currentUser.id && !p.done && p.date >= today)
      .sort((a, b) => sortByDateThenTime(a, b))
      .slice(0, 5);
  }, [state.plannerItems, currentUser.id]);

  const myPendingEquipment = state.equipmentRequests.filter(
    (r) => r.requestedBy === currentUser.id && (r.status === 'pending_advisor' || r.status === 'pending_admin')
  ).length;

  const adminCounts = {
    accounts: state.users.filter((u) => u.status === 'pending').length,
    clubs: state.clubRequests.filter((r) => r.status === 'pending').length,
    equipment: state.equipmentRequests.filter((r) => r.status === 'pending_admin').length,
    rooms: state.roomBookings.filter((b) => b.status === 'pending').length,
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome back, {currentUser.name.split(' ')[0]}</h1>
          <p className="subtitle">Here's what's happening across your clubs.</p>
        </div>
      </div>

      <div className="grid cols-3" style={{ marginBottom: '1.75em' }}>
        <div className="card">
          <Users size={20} aria-hidden="true" style={{ color: 'var(--accent)' }} />
          <h3 style={{ marginTop: '0.5em' }}>{myClubIds.length}</h3>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>Clubs joined</p>
        </div>
        <div className="card">
          <ClipboardList size={20} aria-hidden="true" style={{ color: 'var(--accent)' }} />
          <h3 style={{ marginTop: '0.5em' }}>{myPendingEquipment}</h3>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>My requests in progress</p>
        </div>
        <div className="card">
          <CalendarClock size={20} aria-hidden="true" style={{ color: 'var(--accent)' }} />
          <h3 style={{ marginTop: '0.5em' }}>{upcomingPlannerItems.length}</h3>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>Upcoming planner items</p>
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
            <Link to="/admin/clubs" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>New club requests</p>
              <h3 style={{ margin: '0.2em 0 0' }}>{adminCounts.clubs}</h3>
            </Link>
            <Link to="/admin/requests" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Equipment requests</p>
              <h3 style={{ margin: '0.2em 0 0' }}>{adminCounts.equipment}</h3>
            </Link>
            <Link to="/admin/rooms" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Room bookings</p>
              <h3 style={{ margin: '0.2em 0 0' }}>{adminCounts.rooms}</h3>
            </Link>
          </div>
        </div>
      )}

      <div className="grid cols-2">
        <div>
          <h2 style={{ fontSize: '1.1em' }}>Upcoming club events</h2>
          {upcomingClubEvents.length === 0 ? (
            <EmptyState
              title="No upcoming events"
              description={myClubIds.length === 0 ? 'Join a club to see its events here.' : 'Nothing scheduled yet — check back soon.'}
              action={myClubIds.length === 0 ? <Link to="/clubs">Browse clubs</Link> : null}
            />
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
              {upcomingClubEvents.map((event) => {
                const club = state.clubs.find((c) => c.id === event.clubId);
                return (
                  <li key={event.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5em' }}>
                      <div>
                        <strong>{event.title}</strong>
                        <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.9em' }}>
                          {formatFriendlyDate(event.date)} · {formatTimeRange(event.startTime, event.endTime)} · {event.location}
                        </p>
                      </div>
                      {club && <Badge tone="accent">{club.name}</Badge>}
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
