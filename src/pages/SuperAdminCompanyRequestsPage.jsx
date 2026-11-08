import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { termsFor } from '../utils/terms.js';

export default function SuperAdminCompanyRequestsPage() {
  const { state, dispatch, currentUser, pushToast } = useApp();

  const pending = useMemo(
    () => state.users.filter((u) => u.role === 'company_admin' && u.status === 'pending' && u.proposedCompany),
    [state.users]
  );
  const decided = useMemo(
    () => state.users.filter((u) => u.role === 'company_admin' && u.status !== 'pending' && u.proposedCompany),
    [state.users]
  );

  const approve = (user) => {
    dispatch({ type: 'APPROVE_COMPANY_SIGNUP', userId: user.id, by: currentUser.id });
    pushToast(`${user.proposedCompany.name} approved — ${user.name} can now log in as its admin.`);
  };
  const deny = (user) => {
    if (!window.confirm(`Deny ${user.proposedCompany.name}'s registration?`)) return;
    dispatch({ type: 'DENY_COMPANY_SIGNUP', userId: user.id });
    pushToast('Registration denied.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Registration requests</h1>
          <p className="subtitle">Someone registering a new school or organization signs up as its admin. Approving creates it and activates their account; schools get a join code for students.</p>
        </div>
      </div>

      <h2 style={{ fontSize: '1.05em' }}>Pending ({pending.length})</h2>
      {pending.length === 0 ? (
        <EmptyState title="Nothing to review" />
      ) : (
        <ul style={{ listStyle: 'none', margin: '0 0 2em', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
          {pending.map((u) => (
            <li key={u.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6em', flexWrap: 'wrap' }}>
                <div>
                  <strong>{u.proposedCompany.name}</strong>{' '}
                  <Badge tone={u.proposedCompany.type === 'school' ? 'accent' : 'neutral'}>{termsFor(u.proposedCompany).Workspace}</Badge>
                  <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.88em' }}>{u.proposedCompany.tagline}</p>
                  <p style={{ margin: '0.3em 0 0', fontSize: '0.9em' }}>{u.proposedCompany.description}</p>
                  <p style={{ margin: '0.3em 0 0', fontSize: '0.8em', color: 'var(--text-faint)' }}>
                    Registered by {u.name} ({u.email}){u.title ? `, ${u.title}` : ''}
                  </p>
                </div>
                <div className="page-actions">
                  <button type="button" className="primary small" onClick={() => approve(u)}>Approve</button>
                  <button type="button" className="danger small" onClick={() => deny(u)}>Deny</button>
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
              <thead><tr><th>Name</th><th>Registered by</th><th>Status</th></tr></thead>
              <tbody>
                {decided.map((u) => (
                  <tr key={u.id}>
                    <td>{u.proposedCompany.name}</td>
                    <td>{u.name}</td>
                    <td><Badge tone={u.status === 'approved' ? 'success' : 'danger'}>{u.status}</Badge></td>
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
