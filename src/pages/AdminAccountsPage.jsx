import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Badge from '../components/common/Badge.jsx';
import Avatar from '../components/common/Avatar.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

// The roles a company admin can hand out. Admin rights themselves are not
// assignable here, so an admin can't accidentally lock themselves out.
const ASSIGNABLE_ROLES = [
  { value: 'employee', label: 'Employee' },
  { value: 'manager', label: 'Manager' },
];

const ROLE_LABELS = { employee: 'Employee', manager: 'Manager', company_admin: 'Company admin' };

export default function AdminAccountsPage() {
  const { state, dispatch, currentUser, pushToast } = useApp();
  const companyId = currentUser.companyId;
  // Role chosen for each pending person before approving (defaults to employee).
  const [pendingRoles, setPendingRoles] = useState({});

  const pending = useMemo(
    () => state.users.filter((u) => u.companyId === companyId && u.status === 'pending'),
    [state.users, companyId]
  );
  const decided = useMemo(
    () => state.users.filter((u) => u.companyId === companyId && u.status !== 'pending').sort((a, b) => a.name.localeCompare(b.name)),
    [state.users, companyId]
  );

  const approve = (user) => {
    const role = pendingRoles[user.id] || 'employee';
    dispatch({ type: 'APPROVE_ACCOUNT', userId: user.id, role });
    pushToast(`${user.name} approved as ${ROLE_LABELS[role].toLowerCase()}.`);
  };
  const deny = (user) => {
    if (!window.confirm(`Deny ${user.name}'s account request?`)) return;
    dispatch({ type: 'DENY_ACCOUNT', userId: user.id });
    pushToast(`${user.name}'s account denied.`);
  };
  const changeRole = (user, role) => {
    dispatch({ type: 'SET_ACCOUNT_ROLE', userId: user.id, role });
    pushToast(`${user.name} is now ${role === 'employee' ? 'an employee' : 'a manager'}.`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Accounts</h1>
          <p className="subtitle">Approve people who asked to join your company and decide what role each person has.</p>
        </div>
      </div>

      <h2 style={{ fontSize: '1.05em' }}>Waiting for approval ({pending.length})</h2>
      {pending.length === 0 ? (
        <EmptyState title="Nothing to review" description="All caught up!" />
      ) : (
        <ul style={{ listStyle: 'none', margin: '0 0 2em', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
          {pending.map((u) => (
            <li key={u.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75em' }}>
              <div className="person-row">
                <Avatar name={u.name} />
                <div>
                  <strong>{u.name}</strong>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88em' }}>{u.email}</p>
                </div>
              </div>
              <div className="page-actions" style={{ alignItems: 'center' }}>
                <label htmlFor={`role-${u.id}`} style={{ margin: 0 }}>Role</label>
                <select
                  id={`role-${u.id}`}
                  value={pendingRoles[u.id] || 'employee'}
                  onChange={(e) => setPendingRoles((prev) => ({ ...prev, [u.id]: e.target.value }))}
                  style={{ width: 'auto' }}
                >
                  {ASSIGNABLE_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
                <button type="button" className="primary small" onClick={() => approve(u)}>Approve</button>
                <button type="button" className="danger small" onClick={() => deny(u)}>Deny</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 style={{ fontSize: '1.05em' }}>Everyone at your company</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
          <tbody>
            {decided.map((u) => {
              const canChange = u.status === 'approved' && u.role !== 'company_admin' && u.id !== currentUser.id;
              return (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    {canChange ? (
                      <select
                        aria-label={`Role for ${u.name}`}
                        value={u.role}
                        onChange={(e) => changeRole(u, e.target.value)}
                        style={{ width: 'auto' }}
                      >
                        {ASSIGNABLE_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                      </select>
                    ) : (
                      ROLE_LABELS[u.role] || u.role
                    )}
                  </td>
                  <td><Badge tone={u.status === 'approved' ? 'success' : 'danger'}>{u.status}</Badge></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="field-hint" style={{ marginTop: '0.75em' }}>
        Managers can propose new teams and start group chats. Who leads a specific team is set on that team's Members tab.
      </p>
    </div>
  );
}
