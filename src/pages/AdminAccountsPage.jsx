import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function AdminAccountsPage() {
  const { state, dispatch, pushToast } = useApp();

  const pending = useMemo(() => state.users.filter((u) => u.status === 'pending'), [state.users]);
  const decided = useMemo(
    () => state.users.filter((u) => u.status !== 'pending').sort((a, b) => a.name.localeCompare(b.name)),
    [state.users]
  );

  const approve = (user) => {
    dispatch({ type: 'APPROVE_ACCOUNT', userId: user.id });
    pushToast(`${user.name}'s account approved.`);
  };
  const deny = (user) => {
    if (!window.confirm(`Deny ${user.name}'s account request?`)) return;
    dispatch({ type: 'DENY_ACCOUNT', userId: user.id });
    pushToast(`${user.name}'s account denied.`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Account Approvals</h1>
          <p className="subtitle">New sign-ups wait here until an admin approves them.</p>
        </div>
      </div>

      <h2 style={{ fontSize: '1.05em' }}>Pending ({pending.length})</h2>
      {pending.length === 0 ? (
        <EmptyState title="Nothing to review" description="All caught up!" />
      ) : (
        <ul style={{ listStyle: 'none', margin: '0 0 2em', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
          {pending.map((u) => (
            <li key={u.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6em' }}>
              <div>
                <strong>{u.name}</strong> <Badge tone="neutral">{u.role}</Badge>
                <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.88em' }}>{u.email}{u.title ? ` · ${u.title}` : ''}</p>
              </div>
              <div className="page-actions">
                <button type="button" className="primary small" onClick={() => approve(u)}>Approve</button>
                <button type="button" className="danger small" onClick={() => deny(u)}>Deny</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 style={{ fontSize: '1.05em' }}>All accounts</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
          <tbody>
            {decided.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                <td><Badge tone={u.status === 'approved' ? 'success' : 'danger'}>{u.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
