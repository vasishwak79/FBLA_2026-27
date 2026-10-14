import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import Modal from '../common/Modal.jsx';
import ResourceRequestForm from '../../forms/ResourceRequestForm.jsx';
import Badge, { resourceStatusTone, resourceStatusLabel } from '../common/Badge.jsx';
import EmptyState from '../common/EmptyState.jsx';

export default function TeamRequestsTab({ team, membership, isManager }) {
  const { state, dispatch, currentUser, usersById, pushToast } = useApp();
  const [showForm, setShowForm] = useState(false);

  const requests = useMemo(
    () => state.resourceRequests
      .filter((r) => r.teamId === team.id)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [state.resourceRequests, team.id]
  );

  const handleSubmit = (values) => {
    dispatch({ type: 'SUBMIT_RESOURCE_REQUEST', companyId: team.companyId, teamId: team.id, requestedBy: currentUser.id, ...values });
    pushToast('Request submitted to your manager.');
    setShowForm(false);
  };

  const handleManagerDecision = (request, decision) => {
    const note = window.prompt(
      decision === 'forward' ? 'Note for the company admin (optional):' : 'Reason for denying (optional):',
      ''
    );
    if (note === null) return;
    dispatch({ type: 'MANAGER_DECIDE_RESOURCE', requestId: request.id, decision, by: currentUser.id, note });
    pushToast(decision === 'forward' ? 'Forwarded to the company admin.' : 'Request denied.');
  };

  return (
    <div>
      <div className="page-header">
        <h2 style={{ fontSize: '1.1em', margin: 0 }}>Resource requests</h2>
        {membership && (
          <button type="button" className="primary small" onClick={() => setShowForm(true)}>
            <Plus size={15} aria-hidden="true" /> New request
          </button>
        )}
      </div>

      {requests.length === 0 ? (
        <EmptyState title="No requests yet" />
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
          {requests.map((r) => (
            <li key={r.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5em', flexWrap: 'wrap' }}>
                <div>
                  <strong>{r.item}</strong> <span style={{ color: 'var(--text-muted)' }}>× {r.quantity}</span>
                  <p style={{ margin: '0.2em 0 0', fontSize: '0.88em' }}>{r.reason}</p>
                  <p style={{ margin: '0.3em 0 0', fontSize: '0.8em', color: 'var(--text-faint)' }}>
                    Requested by {usersById[r.requestedBy]?.name || 'Unknown'} on {r.createdAt}
                  </p>
                </div>
                <Badge tone={resourceStatusTone(r.status)}>{resourceStatusLabel(r.status)}</Badge>
              </div>

              {isManager && r.status === 'pending_manager' && (
                <div className="page-actions" style={{ marginTop: '0.75em' }}>
                  <button type="button" className="primary small" onClick={() => handleManagerDecision(r, 'forward')}>Approve &amp; forward to admin</button>
                  <button type="button" className="danger small" onClick={() => handleManagerDecision(r, 'deny')}>Deny</button>
                </div>
              )}

              {r.history.length > 1 && (
                <details style={{ marginTop: '0.6em' }}>
                  <summary style={{ cursor: 'pointer', fontSize: '0.82em', color: 'var(--text-muted)' }}>History</summary>
                  <ul style={{ margin: '0.4em 0 0', paddingLeft: '1.1em', fontSize: '0.82em' }}>
                    {r.history.map((h, i) => (
                      <li key={i}>
                        {h.at} — {resourceStatusLabel(h.status)} by {usersById[h.by]?.name || 'Unknown'}
                        {h.note ? `: ${h.note}` : ''}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}

      {showForm && (
        <Modal title="New resource request" onClose={() => setShowForm(false)}>
          <ResourceRequestForm onSubmit={handleSubmit} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}
