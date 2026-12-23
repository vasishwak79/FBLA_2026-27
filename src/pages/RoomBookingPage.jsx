import React, { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getUserMemberships, canManageTeamContent } from '../utils/permissions.js';
import { todayISO, formatFriendlyDate, formatTimeRange, sortByDateThenTime } from '../utils/date.js';
import Modal from '../components/common/Modal.jsx';
import RoomBookingForm from '../forms/RoomBookingForm.jsx';
import Badge, { bookingStatusTone } from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useTerms } from '../hooks/useTerms.js';
import { useVisibleTeams } from '../hooks/useVisibleTeams.js';

export default function RoomBookingPage() {
  const { state, dispatch, currentUser, teamsById, roomsById, pushToast } = useApp();
  const terms = useTerms();
  const visibleTeams = useVisibleTeams();
  const [showForm, setShowForm] = useState(false);
  const companyId = currentUser.companyId;

  const companyRooms = useMemo(
    () => state.rooms.filter((r) => r.companyId === companyId),
    [state.rooms, companyId]
  );

  const manageableTeams = useMemo(() => {
    const memberships = getUserMemberships(state.memberships, currentUser.id);
    return memberships
      .filter((m) => canManageTeamContent(m.role))
      .map((m) => teamsById[m.teamId])
      .filter(Boolean);
  }, [state.memberships, currentUser.id, teamsById]);

  const myTeamIds = useMemo(
    () => getUserMemberships(state.memberships, currentUser.id).map((m) => m.teamId),
    [state.memberships, currentUser.id]
  );

  const relevantBookings = useMemo(
    () => state.roomBookings
      .filter((b) => b.companyId === companyId && myTeamIds.includes(b.teamId))
      .sort((a, b) => sortByDateThenTime(a, b)),
    [state.roomBookings, companyId, myTeamIds]
  );

  const handleSubmit = (values) => {
    dispatch({ type: 'SUBMIT_ROOM_BOOKING', companyId, requestedBy: currentUser.id, ...values });
    pushToast(`Room booking request sent to your ${terms.admin}.`);
    setShowForm(false);
  };

  const handleCancel = (bookingId) => {
    if (!window.confirm('Cancel this room booking?')) return;
    dispatch({ type: 'CANCEL_ROOM_BOOKING', bookingId, by: currentUser.id });
    pushToast('Booking canceled.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Room Booking</h1>
          <p className="subtitle">Reserve a company room for a team meeting or event.</p>
        </div>
        {manageableTeams.length > 0 && companyRooms.length > 0 && (
          <div className="page-actions">
            <button type="button" className="primary" onClick={() => setShowForm(true)}>
              <Plus size={16} aria-hidden="true" /> Request a room
            </button>
          </div>
        )}
      </div>

      {manageableTeams.length === 0 && (
        <div className="card" style={{ marginBottom: '1.5em' }}>
          <p style={{ margin: 0 }}>
            Only team managers and leads can request room bookings. Ask your manager if your team needs
            a room reserved — you can still see your teams' bookings below.
          </p>
        </div>
      )}

      <div className="grid cols-2" style={{ marginBottom: '1.75em' }}>
        <div>
          <h2 style={{ fontSize: '1.05em' }}>Available rooms</h2>
          {companyRooms.length === 0 ? (
            <EmptyState title="No rooms set up yet" description={`Ask your ${terms.admin} to add one.`} />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Room</th><th>Building</th><th>Capacity</th><th>Features</th></tr>
                </thead>
                <tbody>
                  {companyRooms.map((r) => (
                    <tr key={r.id}>
                      <td>{r.name}</td>
                      <td>{r.building}</td>
                      <td>{r.capacity}</td>
                      <td>{r.features}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div>
          <h2 style={{ fontSize: '1.05em' }}>My {terms.groups}' bookings</h2>
          {relevantBookings.length === 0 ? (
            <EmptyState title="No bookings yet" />
          ) : (
            <ul className="stack-list">
              {relevantBookings.map((b) => {
                const room = roomsById[b.roomId];
                const team = teamsById[b.teamId];
                // An approved booking holds the room, so whoever made it can give it back.
                const canCancel = b.requestedBy === currentUser.id
                  && (b.status === 'pending' || (b.status === 'approved' && b.date >= todayISO()));
                return (
                  <li key={b.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5em' }}>
                      <div>
                        <strong>{room?.name}</strong>
                        <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.88em' }}>
                          {team?.name} · {formatFriendlyDate(b.date)} · {formatTimeRange(b.startTime, b.endTime)}
                        </p>
                        <p style={{ margin: '0.2em 0 0', fontSize: '0.88em' }}>{b.purpose}</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4em' }}>
                        <Badge tone={bookingStatusTone(b.status)}>{b.status}</Badge>
                        {canCancel && (
                          <button type="button" className="ghost icon-btn small" aria-label="Cancel booking" onClick={() => handleCancel(b.id)}>
                            <X size={14} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {showForm && (
        <Modal title="Request a room booking" onClose={() => setShowForm(false)}>
          <RoomBookingForm
            terms={terms}
            rooms={companyRooms}
            manageableTeams={manageableTeams}
            bookings={state.roomBookings}
            visibleTeams={visibleTeams}
            onSubmit={handleSubmit}
            onCancel={() => setShowForm(false)}
          />
        </Modal>
      )}
    </div>
  );
}
