import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { formatFriendlyDate, formatTimeRange, sortByDateThenTime } from '../utils/date.js';
import Badge, { bookingStatusTone } from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Modal from '../components/common/Modal.jsx';
import AddRoomForm from '../forms/AddRoomForm.jsx';
import { useTerms } from '../hooks/useTerms.js';

export default function AdminRoomsPage() {
  const { state, dispatch, teamsById, roomsById, usersById, currentUser, pushToast } = useApp();
  const terms = useTerms();
  const [showAddRoom, setShowAddRoom] = useState(false);
  const companyId = currentUser.companyId;

  const companyRooms = useMemo(() => state.rooms.filter((r) => r.companyId === companyId), [state.rooms, companyId]);

  const pendingBookings = useMemo(
    () => state.roomBookings.filter((b) => b.companyId === companyId && b.status === 'pending').sort((a, b) => sortByDateThenTime(a, b)),
    [state.roomBookings, companyId]
  );
  const decidedBookings = useMemo(
    () => state.roomBookings.filter((b) => b.companyId === companyId && b.status !== 'pending').sort((a, b) => sortByDateThenTime(a, b)),
    [state.roomBookings, companyId]
  );

  const decide = (booking, status) => {
    dispatch({ type: 'DECIDE_ROOM_BOOKING', bookingId: booking.id, status, by: currentUser.id });
    pushToast(status === 'approved' ? 'Booking approved.' : 'Booking denied.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Rooms &amp; Bookings</h1>
          <p className="subtitle">Approve room requests from team managers and leads, and manage your company's room list.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="primary" onClick={() => setShowAddRoom(true)}><Plus size={16} aria-hidden="true" /> Add room</button>
        </div>
      </div>

      <h2 style={{ fontSize: '1.05em' }}>Pending bookings ({pendingBookings.length})</h2>
      {pendingBookings.length === 0 ? (
        <EmptyState title="Nothing to review" />
      ) : (
        <ul style={{ listStyle: 'none', margin: '0 0 2em', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
          {pendingBookings.map((b) => (
            <li key={b.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6em', flexWrap: 'wrap' }}>
                <div>
                  <strong>{roomsById[b.roomId]?.name}</strong>
                  <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.88em' }}>
                    {teamsById[b.teamId]?.name} · {formatFriendlyDate(b.date)} · {formatTimeRange(b.startTime, b.endTime)}
                  </p>
                  <p style={{ margin: '0.2em 0 0', fontSize: '0.88em' }}>{b.purpose}</p>
                  <p style={{ margin: '0.3em 0 0', fontSize: '0.8em', color: 'var(--text-faint)' }}>Requested by {usersById[b.requestedBy]?.name || 'Unknown'}</p>
                </div>
                <Badge tone={bookingStatusTone(b.status)}>{b.status}</Badge>
              </div>
              <div className="page-actions" style={{ marginTop: '0.75em' }}>
                <button type="button" className="primary small" onClick={() => decide(b, 'approved')}>Approve</button>
                <button type="button" className="danger small" onClick={() => decide(b, 'denied')}>Deny</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 style={{ fontSize: '1.05em' }}>Decided</h2>
      {decidedBookings.length === 0 ? (
        <EmptyState title="No decisions yet" />
      ) : (
        <div className="table-wrap" style={{ marginBottom: '2em' }}>
          <table>
            <thead><tr><th>Room</th><th>{terms.Group}</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {decidedBookings.map((b) => (
                <tr key={b.id}>
                  <td>{roomsById[b.roomId]?.name}</td>
                  <td>{teamsById[b.teamId]?.name}</td>
                  <td>{formatFriendlyDate(b.date)}</td>
                  <td><Badge tone={bookingStatusTone(b.status)}>{b.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 style={{ fontSize: '1.05em' }}>{terms.Workspace} rooms</h2>
      {companyRooms.length === 0 ? (
        <EmptyState title="No rooms yet" description="Add your first room above." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Room</th><th>Building</th><th>Capacity</th><th>Features</th></tr></thead>
            <tbody>
              {companyRooms.map((r) => (
                <tr key={r.id}><td>{r.name}</td><td>{r.building}</td><td>{r.capacity}</td><td>{r.features}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAddRoom && (
        <Modal title="Add a room" onClose={() => setShowAddRoom(false)}>
          <AddRoomForm
            onSubmit={(room) => {
              dispatch({ type: 'ADD_ROOM', room: { ...room, companyId } });
              pushToast('Room added.');
              setShowAddRoom(false);
            }}
            onCancel={() => setShowAddRoom(false)}
          />
        </Modal>
      )}
    </div>
  );
}
