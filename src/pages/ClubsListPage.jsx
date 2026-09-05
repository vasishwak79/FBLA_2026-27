import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getMembership, clubRoleLabel } from '../utils/permissions.js';
import Modal from '../components/common/Modal.jsx';
import CreateClubForm from '../forms/CreateClubForm.jsx';
import JoinClubForm from '../forms/JoinClubForm.jsx';
import Badge, { clubRoleTone } from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function ClubsListPage() {
  const { state, dispatch, currentUser, pushToast } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [joinTarget, setJoinTarget] = useState(null); // the club currently being joined, or null

  const approvedClubs = useMemo(
    () => state.clubs.filter((c) => c.status === 'approved'),
    [state.clubs]
  );

  const myRequests = useMemo(
    () => state.clubRequests.filter((r) => r.proposedBy === currentUser.id),
    [state.clubRequests, currentUser.id]
  );

  const myPendingJoinClubIds = useMemo(
    () => new Set(
      state.clubJoinRequests
        .filter((r) => r.userId === currentUser.id && r.status === 'pending')
        .map((r) => r.clubId)
    ),
    [state.clubJoinRequests, currentUser.id]
  );

  const handleLeave = (clubId) => {
    if (!window.confirm('Leave this club?')) return;
    dispatch({ type: 'LEAVE_CLUB', userId: currentUser.id, clubId });
    pushToast('Left club.');
  };

  const handleCreate = (values) => {
    dispatch({ type: 'REQUEST_NEW_CLUB', ...values, proposedBy: currentUser.id });
    pushToast('Club request sent to the school admin.');
    setShowCreate(false);
  };

  const handleJoinWithCode = (code) => {
    dispatch({ type: 'JOIN_CLUB_WITH_CODE', userId: currentUser.id, clubId: joinTarget.id, code });
    pushToast(`Joined ${joinTarget.name}!`);
    setJoinTarget(null);
  };

  const handleApply = (message) => {
    dispatch({ type: 'REQUEST_JOIN_CLUB', userId: currentUser.id, clubId: joinTarget.id, message });
    pushToast('Application sent — the advisor will review it.');
    setJoinTarget(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Browse Clubs</h1>
          <p className="subtitle">Join with a code from your club, or apply and wait for the advisor to approve.</p>
        </div>
        {currentUser.role === 'advisor' && (
          <div className="page-actions">
            <button type="button" className="primary" onClick={() => setShowCreate(true)}>
              <Plus size={16} aria-hidden="true" /> Propose a new club
            </button>
          </div>
        )}
      </div>

      {myRequests.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5em' }}>
          <h2 style={{ fontSize: '1em' }}>Your club proposals</h2>
          <ul style={{ margin: 0, paddingLeft: '1.1em' }}>
            {myRequests.map((r) => (
              <li key={r.id} style={{ marginBottom: '0.3em' }}>
                {r.name} — <Badge tone={r.status === 'pending' ? 'warning' : r.status === 'approved' ? 'success' : 'danger'}>{r.status}</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}

      {approvedClubs.length === 0 ? (
        <EmptyState title="No clubs yet" description="Once the admin approves a club, it will show up here." />
      ) : (
        <div className="grid cols-3">
          {approvedClubs.map((club) => {
            const membership = getMembership(state.memberships, currentUser.id, club.id);
            const isPendingApplication = myPendingJoinClubIds.has(club.id);
            return (
              <div key={club.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5em' }}>
                <div
                  style={{
                    background: club.theme?.banner || 'var(--accent)',
                    borderRadius: 'var(--radius-sm)',
                    height: 64,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.6em',
                  }}
                  aria-hidden="true"
                >
                  {club.theme?.emoji || '⭐'}
                </div>
                <h3 style={{ margin: 0 }}>
                  <Link to={`/clubs/${club.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>{club.name}</Link>
                </h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9em' }}>{club.tagline}</p>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {membership ? (
                    <>
                      <Badge tone={clubRoleTone(membership.role)}>{clubRoleLabel(membership.role)}</Badge>
                      <div style={{ display: 'flex', gap: '0.4em' }}>
                        <Link to={`/clubs/${club.id}`}><button type="button" className="ghost small">Open</button></Link>
                        {membership.role === 'member' && (
                          <button type="button" className="ghost small" onClick={() => handleLeave(club.id)}>Leave</button>
                        )}
                      </div>
                    </>
                  ) : isPendingApplication ? (
                    <Badge tone="warning">Application pending</Badge>
                  ) : (
                    <button type="button" className="primary small" onClick={() => setJoinTarget(club)}>Join / apply</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showCreate && (
        <Modal title="Propose a new club" onClose={() => setShowCreate(false)}>
          <CreateClubForm onSubmit={handleCreate} onCancel={() => setShowCreate(false)} />
        </Modal>
      )}

      {joinTarget && (
        <Modal title={`Join ${joinTarget.name}`} onClose={() => setJoinTarget(null)}>
          <JoinClubForm
            club={joinTarget}
            hasPendingApplication={myPendingJoinClubIds.has(joinTarget.id)}
            onJoinWithCode={handleJoinWithCode}
            onApply={handleApply}
            onCancel={() => setJoinTarget(null)}
          />
        </Modal>
      )}
    </div>
  );
}
