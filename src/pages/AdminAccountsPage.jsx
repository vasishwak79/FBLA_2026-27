import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Badge from '../components/common/Badge.jsx';
import Avatar from '../components/common/Avatar.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useTerms } from '../hooks/useTerms.js';

// The roles an admin can hand out (employee/manager in a company,
// student/teacher in a school). Admin rights themselves are not assignable
// here, so an admin can't accidentally lock themselves out.
const ASSIGNABLE_ROLES = ['employee', 'manager'];

const withArticle = (word) => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;

export default function AdminAccountsPage() {
  const { state, dispatch, currentUser, companiesById, pushToast } = useApp();
  const t = useTerms();
  const companyId = currentUser.companyId;
  const company = companiesById[companyId];
  const isSchool = t.kind === 'school';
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
    dispatch({ type: 'APPROVE_ACCOUNT', userId: user.id, role, by: currentUser.id });
    pushToast(`${user.name} approved as ${withArticle(t.roles[role].toLowerCase())}.`);
  };
  const deny = (user) => {
    if (!window.confirm(`Deny ${user.name}'s account request?`)) return;
    dispatch({ type: 'DENY_ACCOUNT', userId: user.id });
    pushToast(`${user.name}'s account denied.`);
  };
  const changeRole = (user, role) => {
    dispatch({ type: 'SET_ACCOUNT_ROLE', userId: user.id, role, by: currentUser.id });
    pushToast(`${user.name} is now ${withArticle(t.roles[role].toLowerCase())}.`);
  };
  const newSchoolCode = () => {
    if (!window.confirm('Make a new school code? The old one will stop working for new sign-ups.')) return;
    dispatch({ type: 'REGENERATE_SCHOOL_CODE', companyId });
    pushToast('New school code created.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Accounts</h1>
          <p className="subtitle">
            {isSchool
              ? 'Students join with your school code. Make someone a teacher here so they can start and advise clubs.'
              : 'Approve people who asked to join your company and decide what role each person has.'}
          </p>
        </div>
      </div>

      {isSchool && (
        <section className="card school-code-card" aria-labelledby="school-code-heading">
          <div>
            <h2 id="school-code-heading">School code</h2>
            <p>Share this with students. They enter it when they sign up and join {company?.name} right away.</p>
          </div>
          <code className="school-code">{company?.joinCode || '—'}</code>
          <button type="button" className="ghost small" onClick={newSchoolCode}>New code</button>
        </section>
      )}

      {/* Students join with the school code, so schools usually have nobody waiting. */}
      {(!isSchool || pending.length > 0) && <h2 style={{ fontSize: '1.05em' }}>Waiting for approval ({pending.length})</h2>}
      {isSchool && pending.length === 0 ? null : pending.length === 0 ? (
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
                  {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>{t.roles[r]}</option>)}
                </select>
                <button type="button" className="primary small" onClick={() => approve(u)}>Approve</button>
                <button type="button" className="danger small" onClick={() => deny(u)}>Deny</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 style={{ fontSize: '1.05em' }}>Everyone at your {t.workspace}</h2>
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
                        {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>{t.roles[r]}</option>)}
                      </select>
                    ) : (
                      t.roles[u.role] || u.role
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
        {isSchool
          ? "Teachers can start clubs and group chats. Who advises or leads a club is set on that club's Members tab."
          : "Managers can propose new teams and start group chats. Who leads a specific team is set on that team's Members tab."}
      </p>
    </div>
  );
}
