import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useTerms } from '../hooks/useTerms.js';

export default function AdminTeamApprovalsPage() {
  const { state, dispatch, currentUser, usersById, pushToast } = useApp();
  const terms = useTerms();
  const companyId = currentUser.companyId;

  const pending = useMemo(
    () => state.teamRequests.filter((r) => r.companyId === companyId && r.status === 'pending'),
    [state.teamRequests, companyId]
  );
  const decided = useMemo(
    () => state.teamRequests.filter((r) => r.companyId === companyId && r.status !== 'pending'),
    [state.teamRequests, companyId]
  );

  const approve = (request) => {
    dispatch({ type: 'APPROVE_TEAM_REQUEST', requestId: request.id, by: currentUser.id });
    pushToast(`${request.name} approved and created.`);
  };
  const deny = (request) => {
    const note = window.prompt('Reason for denying (optional):', '') || '';
    dispatch({ type: 'DENY_TEAM_REQUEST', requestId: request.id, note, by: currentUser.id });
    pushToast(`${request.name} denied.`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{terms.Group} Approvals</h1>
          <p className="subtitle">Managers propose new teams here; approving creates the team.</p>
        </div>
      </div>

      <h2 style={{ fontSize: '1.05em' }}>Pending ({pending.length})</h2>
      {pending.length === 0 ? (
        <EmptyState title="Nothing to review" description={`No new ${terms.group} requests right now.`} />
      ) : (
        <ul style={{ listStyle: 'none', margin: '0 0 2em', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
          {pending.map((r) => (
            <li key={r.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6em', flexWrap: 'wrap' }}>
                <div>
                  <strong>{r.name}</strong>
                  <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.88em' }}>{r.tagline}</p>
                  <p style={{ margin: '0.3em 0 0', fontSize: '0.9em' }}>{r.description}</p>
                  <p style={{ margin: '0.3em 0 0', fontSize: '0.8em', color: 'var(--text-faint)' }}>
                    Proposed by {usersById[r.proposedBy]?.name || 'Unknown'} on {r.createdAt}
                  </p>
                </div>
                <div className="page-actions">
                  <button type="button" className="primary small" onClick={() => approve(r)}>Approve</button>
                  <button type="button" className="danger small" onClick={() => deny(r)}>Deny</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {decided.length > 0 && (
        <>
          <h2 style={{ fontSize: '1.05em' }}>Decided</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>{terms.Group}</th><th>Proposed by</th><th>Status</th></tr></thead>
              <tbody>
                {decided.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{usersById[r.proposedBy]?.name || 'Unknown'}</td>
                    <td><Badge tone={r.status === 'approved' ? 'success' : 'danger'}>{r.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
