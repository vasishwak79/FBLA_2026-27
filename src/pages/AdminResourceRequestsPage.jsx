import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Badge, { resourceStatusTone, resourceStatusLabel } from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useTerms } from '../hooks/useTerms.js';

export default function AdminResourceRequestsPage() {
  const { state, dispatch, usersById, teamsById, currentUser, pushToast } = useApp();
  const terms = useTerms();
  const companyId = currentUser.companyId;

  const pending = useMemo(
    () => state.resourceRequests.filter((r) => r.companyId === companyId && r.status === 'pending_admin'),
    [state.resourceRequests, companyId]
  );
  const decided = useMemo(
    () => state.resourceRequests.filter((r) => r.companyId === companyId && (r.status === 'approved' || r.status === 'denied'))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [state.resourceRequests, companyId]
  );

  const decide = (request, decision) => {
    const note = window.prompt(
      decision === 'approve' ? `Note for the ${terms.group} (optional):` : 'Reason for denying (optional):',
      ''
    );
    if (note === null) return;
    dispatch({ type: 'ADMIN_DECIDE_RESOURCE', requestId: request.id, decision, by: currentUser.id, note });
    pushToast(decision === 'approve' ? 'Request approved.' : 'Request denied.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Resource Requests</h1>
          <p className="subtitle">Requests managers have already approved and forwarded to you.</p>
        </div>
      </div>

      <h2 style={{ fontSize: '1.05em' }}>Awaiting your decision ({pending.length})</h2>
      {pending.length === 0 ? (
        <EmptyState title="Nothing to review" />
      ) : (
        <ul style={{ listStyle: 'none', margin: '0 0 2em', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
          {pending.map((r) => (
            <li key={r.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6em', flexWrap: 'wrap' }}>
                <div>
                  <strong>{r.item}</strong> <span style={{ color: 'var(--text-muted)' }}>× {r.quantity}</span>
                  <p style={{ margin: '0.2em 0 0', fontSize: '0.88em' }}>{r.reason}</p>
                  <p style={{ margin: '0.3em 0 0', fontSize: '0.8em', color: 'var(--text-faint)' }}>
                    {teamsById[r.teamId]?.name} · requested by {usersById[r.requestedBy]?.name || 'Unknown'}
                  </p>
                </div>
                <Badge tone={resourceStatusTone(r.status)}>{resourceStatusLabel(r.status)}</Badge>
              </div>
              <div className="page-actions" style={{ marginTop: '0.75em' }}>
                <button type="button" className="primary small" onClick={() => decide(r, 'approve')}>Approve</button>
                <button type="button" className="danger small" onClick={() => decide(r, 'deny')}>Deny</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 style={{ fontSize: '1.05em' }}>Decided</h2>
      {decided.length === 0 ? (
        <EmptyState title="No decisions yet" />
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Item</th><th>{terms.Group}</th><th>Status</th></tr></thead>
            <tbody>
              {decided.map((r) => (
                <tr key={r.id}>
                  <td>{r.item}</td>
                  <td>{teamsById[r.teamId]?.name}</td>
                  <td><Badge tone={resourceStatusTone(r.status)}>{resourceStatusLabel(r.status)}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
