import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { formatDateRange } from '../../utils/date.js';
import Avatar from '../common/Avatar.jsx';
import Badge, { bookingStatusTone } from '../common/Badge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { LEAVE_TYPES } from '../../forms/LeaveRequestForm.jsx';

/**
 * Time-off requests for one team. Members see their own requests plus
 * teammates' approved time off; the manager sees everything and decides
 * requests from their reports (their own go to the company admin).
 */
export default function TeamTimeOffTab({ team, isManager }) {
  const { state, dispatch, currentUser, usersById, pushToast } = useApp();

  const leaves = useMemo(
    () => state.leaveRequests
      .filter((l) => l.teamId === team.id && (isManager || l.userId === currentUser.id || l.status === 'approved'))
      .sort((a, b) => (a.startDate < b.startDate ? -1 : 1)),
    [state.leaveRequests, team.id, isManager, currentUser.id]
  );

  const decide = (leave, status) => {
    dispatch({ type: 'DECIDE_LEAVE', leaveId: leave.id, status, by: currentUser.id });
    pushToast(status === 'approved' ? 'Time off approved.' : 'Time off denied.');
  };

  const cancel = (leave) => {
    if (!window.confirm('Cancel this time-off request?')) return;
    dispatch({ type: 'CANCEL_LEAVE', leaveId: leave.id });
    pushToast('Request canceled.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 style={{ fontSize: '1.1em', margin: 0 }}>Time off</h2>
          <p className="subtitle">Request days off from the Calendar tab — pick a day, then “Request time off.”</p>
        </div>
      </div>

      {leaves.length === 0 ? (
        <EmptyState title="No time off on the books" />
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
          {leaves.map((leave) => {
            const person = usersById[leave.userId];
            const isMine = leave.userId === currentUser.id;
            const canDecide = isManager && !isMine && leave.status === 'pending' && leave.approverRole === 'manager';
            return (
              <li key={leave.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6em', flexWrap: 'wrap' }}>
                  <div className="person-row">
                    <Avatar name={person?.name} />
                    <div>
                      <strong>{person?.name}{isMine ? ' (you)' : ''}</strong>
                      <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88em' }}>
                        {formatDateRange(leave.startDate, leave.endDate)} · {LEAVE_TYPES[leave.type]}
                      </p>
                      {leave.note && (isManager || isMine) && <p style={{ margin: '0.2em 0 0', fontSize: '0.88em' }}>{leave.note}</p>}
                    </div>
                  </div>
                  <Badge tone={bookingStatusTone(leave.status)}>
                    {leave.status === 'pending' && leave.approverRole === 'admin' ? 'pending · company admin' : leave.status}
                  </Badge>
                </div>
                {(canDecide || (isMine && leave.status === 'pending')) && (
                  <div className="page-actions" style={{ marginTop: '0.75em' }}>
                    {canDecide && (
                      <>
                        <button type="button" className="primary small" onClick={() => decide(leave, 'approved')}>Approve</button>
                        <button type="button" className="danger small" onClick={() => decide(leave, 'denied')}>Deny</button>
                      </>
                    )}
                    {isMine && leave.status === 'pending' && (
                      <button type="button" className="ghost small" onClick={() => cancel(leave)}>Cancel request</button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
