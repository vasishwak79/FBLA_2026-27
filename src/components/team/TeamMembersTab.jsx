import React, { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { getTeamMemberships, teamRoleLabel } from '../../utils/permissions.js';
import Badge, { teamRoleTone } from '../common/Badge.jsx';
import EmptyState from '../common/EmptyState.jsx';

export default function TeamMembersTab({ team, canManage, isManager }) {
  const { state, dispatch, usersById, pushToast } = useApp();

  const members = useMemo(() => {
    return getTeamMemberships(state.memberships, team.id)
      .map((m) => ({ ...m, user: usersById[m.userId] }))
      .filter((m) => m.user)
      .sort((a, b) => a.user.name.localeCompare(b.user.name));
  }, [state.memberships, team.id, usersById]);

  const pendingApplications = useMemo(
    () => state.teamJoinRequests
      .filter((r) => r.teamId === team.id && r.status === 'pending')
      .map((r) => ({ ...r, user: usersById[r.userId] }))
      .filter((r) => r.user),
    [state.teamJoinRequests, team.id, usersById]
  );

  const handleRoleChange = (userId, role) => {
    dispatch({ type: 'SET_MEMBER_ROLE', userId, teamId: team.id, role });
    pushToast('Role updated.');
  };

  const handleRegenerateCode = () => {
    if (!window.confirm('Generate a new join code? The old code will stop working.')) return;
    dispatch({ type: 'REGENERATE_JOIN_CODE', teamId: team.id });
    pushToast('New join code generated.');
  };

  const handleApprove = (request) => {
    dispatch({ type: 'APPROVE_JOIN_REQUEST', requestId: request.id });
    pushToast(`${request.user.name} added to the team.`);
  };

  const handleDeny = (request) => {
    const note = window.prompt('Reason for denying (optional):', '') || '';
    dispatch({ type: 'DENY_JOIN_REQUEST', requestId: request.id, note });
    pushToast('Application denied.');
  };

  return (
    <div>
      {canManage && (
        <div className="card" style={{ marginBottom: '1.5em', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75em' }}>
          <div>
            <strong>Join code:</strong>{' '}
            <span style={{ fontFamily: 'monospace', fontSize: '1.1em', letterSpacing: '0.05em' }}>{team.joinCode}</span>
            <p style={{ margin: '0.2em 0 0', fontSize: '0.85em', color: 'var(--text-muted)' }}>
              Share this so teammates can join instantly instead of applying.
            </p>
          </div>
          {isManager && (
            <button type="button" className="ghost small" onClick={handleRegenerateCode}>
              <RefreshCw size={14} aria-hidden="true" /> New code
            </button>
          )}
        </div>
      )}

      {isManager && (
        <div style={{ marginBottom: '1.75em' }}>
          <h2 style={{ fontSize: '1.05em' }}>Pending applications ({pendingApplications.length})</h2>
          {pendingApplications.length === 0 ? (
            <EmptyState title="No applications waiting" />
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
              {pendingApplications.map((r) => (
                <li key={r.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6em', flexWrap: 'wrap' }}>
                  <div>
                    <strong>{r.user.name}</strong>
                    {r.message && <p style={{ margin: '0.2em 0 0', fontSize: '0.88em' }}>{r.message}</p>}
                  </div>
                  <div className="page-actions">
                    <button type="button" className="primary small" onClick={() => handleApprove(r)}>Approve</button>
                    <button type="button" className="danger small" onClick={() => handleDeny(r)}>Deny</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <h2 style={{ fontSize: '1.05em' }}>Members</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              {isManager && <th>Change role</th>}
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.userId}>
                <td>{m.user.name}</td>
                <td><Badge tone={teamRoleTone(m.role)}>{teamRoleLabel(m.role)}</Badge></td>
                {isManager && (
                  <td>
                    {m.role === 'manager' ? (
                      <span style={{ color: 'var(--text-faint)', fontSize: '0.85em' }}>—</span>
                    ) : (
                      <select
                        aria-label={`Change role for ${m.user.name}`}
                        value={m.role}
                        onChange={(e) => handleRoleChange(m.userId, e.target.value)}
                        style={{ width: 'auto' }}
                      >
                        <option value="member">Member</option>
                        <option value="lead">Team Lead</option>
                      </select>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isManager && (
        <p className="field-hint" style={{ marginTop: '0.75em' }}>
          Leads can add calendar events and customize this team's page, but only you can decide on resource requests and join applications.
        </p>
      )}
    </div>
  );
}
