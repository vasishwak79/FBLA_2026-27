import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KeyRound, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { canBrowseTeams, canProposeTeam, getMembership, teamRoleLabel } from '../utils/permissions.js';
import { getTeamIcon } from '../utils/teamIcons.js';
import Modal from '../components/common/Modal.jsx';
import JoinClubModal from '../components/team/JoinClubModal.jsx';
import CreateTeamForm from '../forms/CreateTeamForm.jsx';
import JoinTeamForm from '../forms/JoinTeamForm.jsx';
import Badge, { teamRoleTone } from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useTerms } from '../hooks/useTerms.js';
import { useVisibleTeams } from '../hooks/useVisibleTeams.js';

const PROPOSAL_TONES = { pending: 'warning', approved: 'success', denied: 'danger' };

/** A small card for things someone else decides: applications and proposals. Items are { id, name, tone, label }. */
function StatusCard({ title, items }) {
  if (items.length === 0) return null;
  return (
    <div className="card" style={{ marginBottom: '1.5em' }}>
      <h2 style={{ fontSize: '1em' }}>{title}</h2>
      <ul style={{ margin: 0, paddingLeft: '1.1em' }}>
        {items.map((item) => (
          <li key={item.id} style={{ marginBottom: '0.3em' }}>
            {item.name} — <Badge tone={item.tone}>{item.label}</Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * /teams. At a company: every team, each with a way to join. At a school:
 * only the clubs you're in, and "Join with code" to add another (?join=1 opens
 * it, so other pages can link there). The school admin sees every club.
 */
export default function TeamsListPage() {
  const { state, dispatch, currentUser, teamsById, pushToast } = useApp();
  const t = useTerms();
  const isSchool = t.kind === 'school';
  const canBrowse = canBrowseTeams(currentUser, t);
  const teams = useVisibleTeams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showCreate, setShowCreate] = useState(false);
  const [joinTarget, setJoinTarget] = useState(null); // companies: the team currently being joined, or null

  const myProposals = useMemo(
    () => state.teamRequests.filter((r) => r.proposedBy === currentUser.id),
    [state.teamRequests, currentUser.id]
  );

  const pendingTeamIds = useMemo(
    () => state.teamJoinRequests
      .filter((r) => r.userId === currentUser.id && r.status === 'pending')
      .map((r) => r.teamId),
    [state.teamJoinRequests, currentUser.id]
  );

  const page = !isSchool
    ? { title: `Browse ${t.Groups}`, intro: 'Join with a code from your team, or apply and wait for the manager to approve.' }
    : canBrowse
      ? { title: 'All Clubs', intro: "Every club at your school. Teachers and students only see the clubs they're in." }
      : { title: 'My Clubs', intro: "The clubs you're in. To join another one, enter the code from its advisor or an officer." };

  const handleLeave = (teamId) => {
    const warning = canBrowse ? '' : " You'll need its code to join again.";
    if (!window.confirm(`Leave this ${t.group}?${warning}`)) return;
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
          <h1>{page.title}</h1>
          <p className="subtitle">{page.intro}</p>
        </div>
        <div className="page-actions">
          {canProposeTeam(currentUser) && (
            <button type="button" className={isSchool ? 'ghost' : 'primary'} onClick={() => setShowCreate(true)}>
              <Plus size={16} aria-hidden="true" /> {isSchool ? 'Start a new club' : 'Propose a new team'}
            </button>
          )}
          {isSchool && (
            <button type="button" className="primary" onClick={() => setSearchParams({ join: '1' })}>
              <KeyRound size={16} aria-hidden="true" /> Join with code
            </button>
          )}
        </div>
      </div>

      <StatusCard
        title={`Your ${t.group} proposals`}
        items={myProposals.map((r) => ({ id: r.id, name: r.name, tone: PROPOSAL_TONES[r.status], label: r.status }))}
      />
      {/* Someone who can see the club's card has "Application pending" on it instead. */}
      {!canBrowse && (
        <StatusCard
          title="Your applications"
          items={pendingTeamIds.map((id) => ({ id, name: teamsById[id]?.name, tone: 'warning', label: 'Application pending' }))}
        />
      )}

      {teams.length === 0 ? (
        canBrowse
          ? <EmptyState title={`No ${t.groups} yet`} description={`Once your ${t.admin} approves a ${t.group}, it will show up here.`} />
          : <EmptyState title="You're not in any clubs yet" description="Ask a club's advisor or an officer for its code, then press “Join with code”." />
      ) : (
        <div className="grid cols-3 is-catalog">
          {teams.map((team) => {
            const membership = getMembership(state.memberships, currentUser.id, team.id);
            const isPendingApplication = pendingTeamIds.includes(team.id);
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
                  {membership && <Badge tone={teamRoleTone(membership.role)}>{teamRoleLabel(membership.role, t)}</Badge>}
                  {!membership && isPendingApplication && <Badge tone="warning">Application pending</Badge>}
                  {/* A school's clubs are joined with the button at the top, so the admin just opens them. */}
                  {(membership || isSchool) && (
                    <div style={{ display: 'flex', gap: '0.4em' }}>
                      <Link to={`/teams/${team.id}`} className="btn ghost small" aria-label={`Open ${team.name}`}>Open</Link>
                      {membership?.role === 'member' && (
                        <button type="button" className="ghost small" onClick={() => handleLeave(team.id)}>Leave</button>
                      )}
                    </div>
                  )}
                  {!membership && !isSchool && !isPendingApplication && (
                    <button type="button" className="primary small" onClick={() => setJoinTarget(team)}>Join / apply</button>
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

      {isSchool && searchParams.get('join') === '1' && (
        <JoinClubModal onClose={() => setSearchParams({}, { replace: true })} />
      )}

      {joinTarget && (
        <Modal title={`Join ${joinTarget.name}`} onClose={() => setJoinTarget(null)}>
          <JoinTeamForm
            team={joinTarget}
            hasPendingApplication={pendingTeamIds.includes(joinTarget.id)}
            onJoinWithCode={handleJoinWithCode}
            onApply={handleApply}
            onCancel={() => setJoinTarget(null)}
          />
        </Modal>
      )}
    </div>
  );
}
