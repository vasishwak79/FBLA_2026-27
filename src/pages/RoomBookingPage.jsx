import React, { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getUserMemberships, canManageClubContent } from '../utils/permissions.js';
import { formatFriendlyDate, formatTimeRange, sortByDateThenTime } from '../utils/date.js';
import Modal from '../components/common/Modal.jsx';
import RoomBookingForm from '../forms/RoomBookingForm.jsx';
import Badge, { bookingStatusTone } from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function RoomBookingPage() {
  const { state, dispatch, currentUser, clubsById, roomsById, pushToast } = useApp();
  const [showForm, setShowForm] = useState(false);

  const manageableClubs = useMemo(() => {
    const memberships = getUserMemberships(state.memberships, currentUser.id);
    return memberships
      .filter((m) => canManageClubContent(m.role))
      .map((m) => clubsById[m.clubId])
      .filter(Boolean);
  }, [state.memberships, currentUser.id, clubsById]);

  const myClubIds = useMemo(
    () => getUserMemberships(state.memberships, currentUser.id).map((m) => m.clubId),
    [state.memberships, currentUser.id]
  );

  const relevantBookings = useMemo(
    () => state.roomBookings
      .filter((b) => myClubIds.includes(b.clubId))
      .sort((a, b) => sortByDateThenTime(a, b)),
    [state.roomBookings, myClubIds]
  );

  const handleSubmit = (values) => {
    dispatch({ type: 'SUBMIT_ROOM_BOOKING', requestedBy: currentUser.id, ...values });
    pushToast('Room booking request sent to the school admin.');
    setShowForm(false);
  };

  const handleCancel = (bookingId) => {
    if (!window.confirm('Cancel this room booking?')) return;
    dispatch({ type: 'CANCEL_ROOM_BOOKING', bookingId });
    pushToast('Booking canceled.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Room Booking</h1>
          <p className="subtitle">Reserve a school room for a club meeting or event.</p>
        </div>
        {manageableClubs.length > 0 && (
          <div className="page-actions">
            <button type="button" className="primary" onClick={() => setShowForm(true)}>
              <Plus size={16} aria-hidden="true" /> Request a room
            </button>
          </div>
        )}
      </div>

      {manageableClubs.length === 0 && (
        <div className="card" style={{ marginBottom: '1.5em' }}>
          <p style={{ margin: 0 }}>
            Only club advisors and officers can request room bookings. Ask an officer or your advisor
            if your club needs a room reserved — you can still see your clubs' bookings below.
          </p>
        </div>
      )}

      <div className="grid cols-2" style={{ marginBottom: '1.75em' }}>
        <div>
          <h2 style={{ fontSize: '1.05em' }}>Available rooms</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Room</th><th>Building</th><th>Capacity</th><th>Features</th></tr>
              </thead>
              <tbody>
                {state.rooms.map((r) => (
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
        </div>

        <div>
          <h2 style={{ fontSize: '1.05em' }}>My clubs' bookings</h2>
          {relevantBookings.length === 0 ? (
            <EmptyState title="No bookings yet" />
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
              {relevantBookings.map((b) => {
                const room = roomsById[b.roomId];
                const club = clubsById[b.clubId];
                const canCancel = b.status === 'pending' && b.requestedBy === currentUser.id;
                return (
                  <li key={b.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5em' }}>
                      <div>
                        <strong>{room?.name}</strong>
                        <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.88em' }}>
                          {club?.name} · {formatFriendlyDate(b.date)} · {formatTimeRange(b.startTime, b.endTime)}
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
          <RoomBookingForm rooms={state.rooms} manageableClubs={manageableClubs} onSubmit={handleSubmit} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}
