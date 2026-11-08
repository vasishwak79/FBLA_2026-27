import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getMembership, teamRoleLabel, canProposeTeam } from '../utils/permissions.js';
import { getTeamIcon } from '../utils/teamIcons.js';
import Modal from '../components/common/Modal.jsx';
import CreateTeamForm from '../forms/CreateTeamForm.jsx';
import JoinTeamForm from '../forms/JoinTeamForm.jsx';
import Badge, { teamRoleTone } from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useTerms } from '../hooks/useTerms.js';

export default function TeamsListPage() {
  const { state, dispatch, currentUser, pushToast } = useApp();
  const t = useTerms();
  const isSchool = t.kind === 'school';
  const [showCreate, setShowCreate] = useState(false);
  const [joinTarget, setJoinTarget] = useState(null); // the team currently being joined, or null

  // Company-scoped: you only ever see and join teams within your own company.
  const companyTeams = useMemo(
    () => state.teams.filter((t) => t.companyId === currentUser.companyId),
    [state.teams, currentUser.companyId]
  );

  const myRequests = useMemo(
    () => state.teamRequests.filter((r) => r.proposedBy === currentUser.id),
    [state.teamRequests, currentUser.id]
  );

  const myPendingJoinTeamIds = useMemo(
    () => new Set(
      state.teamJoinRequests
        .filter((r) => r.userId === currentUser.id && r.status === 'pending')
        .map((r) => r.teamId)
    ),
    [state.teamJoinRequests, currentUser.id]
  );

  const handleLeave = (teamId) => {
    if (!window.confirm(`Leave this ${t.group}?`)) return;
    dispatch({ type: 'LEAVE_TEAM', userId: currentUser.id, teamId });
    pushToast(`You left the ${t.group}.`);
  };

  const handleCreate = (values) => {
    dispatch({ type: 'REQUEST_NEW_TEAM', ...values, companyId: currentUser.companyId, proposedBy: currentUser.id });
    pushToast(`${t.Group} request sent to your ${t.admin}.`);
    setShowCreate(false);
  };

  const handleJoinWithCode = (code) => {
    dispatch({ type: 'JOIN_TEAM_WITH_CODE', userId: currentUser.id, teamId: joinTarget.id, code });
    pushToast(`Joined ${joinTarget.name}!`);
    setJoinTarget(null);
  };

  const handleApply = (message) => {
    dispatch({ type: 'REQUEST_JOIN_TEAM', userId: currentUser.id, teamId: joinTarget.id, message });
    pushToast(`Application sent. The ${t.leader} will review it.`);
    setJoinTarget(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Browse {t.Groups}</h1>
          <p className="subtitle">
            {isSchool
              ? "Join a club with the code from its advisor or an officer. Some clubs also ask you to apply."
              : 'Join with a code from your team, or apply and wait for the manager to approve.'}
          </p>
        </div>
        {canProposeTeam(currentUser) && (
          <div className="page-actions">
            <button type="button" className="primary" onClick={() => setShowCreate(true)}>
              <Plus size={16} aria-hidden="true" /> {isSchool ? 'Start a new club' : 'Propose a new team'}
            </button>
          </div>
        )}
      </div>

      {myRequests.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5em' }}>
          <h2 style={{ fontSize: '1em' }}>Your {t.group} proposals</h2>
          <ul style={{ margin: 0, paddingLeft: '1.1em' }}>
            {myRequests.map((r) => (
              <li key={r.id} style={{ marginBottom: '0.3em' }}>
                {r.name} — <Badge tone={r.status === 'pending' ? 'warning' : r.status === 'approved' ? 'success' : 'danger'}>{r.status}</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}

      {companyTeams.length === 0 ? (
        <EmptyState title={`No ${t.groups} yet`} description={`Once your ${t.admin} approves a ${t.group}, it will show up here.`} />
      ) : (
        <div className="grid cols-3">
          {companyTeams.map((team) => {
            const membership = getMembership(state.memberships, currentUser.id, team.id);
            const isPendingApplication = myPendingJoinTeamIds.has(team.id);
            const TeamIcon = getTeamIcon(team.theme?.icon);
            return (
              <div key={team.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5em' }}>
                <div
                  className="team-tile-icon"
                  style={{ background: team.theme?.accent || 'var(--accent)' }}
                  aria-hidden="true"
                >
                  <TeamIcon size={22} />
                </div>
                <h3 style={{ margin: 0 }}>
                  <Link to={`/teams/${team.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>{team.name}</Link>
                </h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9em' }}>{team.tagline}</p>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {membership ? (
                    <>
                      <Badge tone={teamRoleTone(membership.role)}>{teamRoleLabel(membership.role, t)}</Badge>
                      <div style={{ display: 'flex', gap: '0.4em' }}>
                        <Link to={`/teams/${team.id}`}><button type="button" className="ghost small">Open</button></Link>
                        {membership.role === 'member' && (
                          <button type="button" className="ghost small" onClick={() => handleLeave(team.id)}>Leave</button>
                        )}
                      </div>
                    </>
                  ) : isPendingApplication ? (
                    <Badge tone="warning">Application pending</Badge>
                  ) : (
                    <button type="button" className="primary small" onClick={() => setJoinTarget(team)}>
                      {isSchool ? 'Join with code' : 'Join / apply'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showCreate && (
        <Modal title={isSchool ? 'Start a new club' : 'Propose a new team'} onClose={() => setShowCreate(false)}>
          <CreateTeamForm terms={t} onSubmit={handleCreate} onCancel={() => setShowCreate(false)} />
        </Modal>
      )}

      {joinTarget && (
        <Modal title={`Join ${joinTarget.name}`} onClose={() => setJoinTarget(null)}>
          <JoinTeamForm
            team={joinTarget}
            isSchool={isSchool}
            hasPendingApplication={myPendingJoinTeamIds.has(joinTarget.id)}
            onJoinWithCode={handleJoinWithCode}
            onApply={handleApply}
            onCancel={() => setJoinTarget(null)}
          />
        </Modal>
      )}
    </div>
  );
}
