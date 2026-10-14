import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { formatDateRange } from '../utils/date.js';
import Avatar from '../components/common/Avatar.jsx';
import Badge, { bookingStatusTone } from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { LEAVE_TYPES } from '../forms/LeaveRequestForm.jsx';

/** Managers can't approve their own time off, so those requests land here with the company admin. */
export default function AdminLeavePage() {
  const { state, dispatch, currentUser, usersById, teamsById, pushToast } = useApp();
  const companyId = currentUser.companyId;

  const escalated = useMemo(
    () => state.leaveRequests.filter((l) => l.companyId === companyId && l.approverRole === 'admin'),
    [state.leaveRequests, companyId]
  );
  const pending = escalated.filter((l) => l.status === 'pending');
  const decided = escalated.filter((l) => l.status !== 'pending');

  const decide = (leave, status) => {
    dispatch({ type: 'DECIDE_LEAVE', leaveId: leave.id, status, by: currentUser.id });
    pushToast(status === 'approved' ? 'Time off approved.' : 'Time off denied.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Time Off</h1>
          <p className="subtitle">Employees' time off is approved by their manager. A manager's own request comes up the chain to you.</p>
        </div>
      </div>

      <h2 style={{ fontSize: '1.05em' }}>Awaiting your decision ({pending.length})</h2>
      {pending.length === 0 ? (
        <EmptyState title="Nothing to review" />
      ) : (
        <ul style={{ listStyle: 'none', margin: '0 0 2em', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
          {pending.map((leave) => (
            <li key={leave.id} className="card">
              <div className="person-row">
                <Avatar name={usersById[leave.userId]?.name} />
                <div style={{ flex: 1 }}>
                  <strong>{usersById[leave.userId]?.name}</strong>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88em' }}>
                    {teamsById[leave.teamId]?.name} · {formatDateRange(leave.startDate, leave.endDate)} · {LEAVE_TYPES[leave.type]}
                  </p>
                  {leave.note && <p style={{ margin: '0.2em 0 0', fontSize: '0.88em' }}>{leave.note}</p>}
                </div>
              </div>
              <div className="page-actions" style={{ marginTop: '0.75em' }}>
                <button type="button" className="primary small" onClick={() => decide(leave, 'approved')}>Approve</button>
                <button type="button" className="danger small" onClick={() => decide(leave, 'denied')}>Deny</button>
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
              <thead><tr><th>Manager</th><th>Team</th><th>Dates</th><th>Status</th></tr></thead>
              <tbody>
                {decided.map((leave) => (
                  <tr key={leave.id}>
                    <td>{usersById[leave.userId]?.name}</td>
                    <td>{teamsById[leave.teamId]?.name}</td>
                    <td>{formatDateRange(leave.startDate, leave.endDate)}</td>
                    <td><Badge tone={bookingStatusTone(leave.status)}>{leave.status}</Badge></td>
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
