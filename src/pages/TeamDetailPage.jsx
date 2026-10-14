import React, { useMemo, useState } from 'react';
import { useParams, useSearchParams, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { getMembership, getTeamMemberships, canManageTeamContent, canManageTeamGovernance } from '../utils/permissions.js';
import TeamHeader from '../components/team/TeamHeader.jsx';
import TeamAboutTab from '../components/team/TeamAboutTab.jsx';
import TeamCalendarTab from '../components/team/TeamCalendarTab.jsx';
import TeamMembersTab from '../components/team/TeamMembersTab.jsx';
import TeamRequestsTab from '../components/team/TeamRequestsTab.jsx';
import TeamTimeOffTab from '../components/team/TeamTimeOffTab.jsx';
import TeamCustomizeTab from '../components/team/TeamCustomizeTab.jsx';
import Modal from '../components/common/Modal.jsx';
import JoinTeamForm from '../forms/JoinTeamForm.jsx';

export default function TeamDetailPage() {
  const { teamId } = useParams();
  const { state, dispatch, currentUser, usersById, pushToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showJoinModal, setShowJoinModal] = useState(false);

  // Company-scoped: a team from another company simply doesn't exist for you.
  const team = state.teams.find((t) => t.id === teamId && t.companyId === currentUser.companyId);
  const membership = team ? getMembership(state.memberships, currentUser.id, team.id) : null;
  const memberCount = team ? getTeamMemberships(state.memberships, team.id).length : 0;
  const canManage = !!membership && canManageTeamContent(membership.role);
  const isManager = !!membership && canManageTeamGovernance(membership.role);
  const hasPendingApplication = team
    ? state.teamJoinRequests.some((r) => r.userId === currentUser.id && r.teamId === team.id && r.status === 'pending')
    : false;

  const availableTabs = useMemo(() => {
    const tabs = [{ key: 'about', label: 'About' }];
    if (membership) {
      tabs.push({ key: 'calendar', label: 'Calendar' });
      tabs.push({ key: 'timeoff', label: 'Time Off' });
      tabs.push({ key: 'members', label: 'Members' });
      tabs.push({ key: 'requests', label: 'Resource Requests' });
    }
    if (canManage) tabs.push({ key: 'customize', label: 'Customize' });
    return tabs;
  }, [membership, canManage]);

  const activeTab = searchParams.get('tab');
  const currentTab = availableTabs.some((t) => t.key === activeTab) ? activeTab : availableTabs[0].key;

  if (!team) return <Navigate to="/teams" replace />;

  const handleJoinWithCode = (code) => {
    dispatch({ type: 'JOIN_TEAM_WITH_CODE', userId: currentUser.id, teamId: team.id, code });
    pushToast(`Joined ${team.name}!`);
    setShowJoinModal(false);
  };

  const handleApply = (message) => {
    dispatch({ type: 'REQUEST_JOIN_TEAM', userId: currentUser.id, teamId: team.id, message });
    pushToast('Application sent — the manager will review it.');
    setShowJoinModal(false);
  };

  return (
    <div style={{ '--team-accent': team.theme?.accent, '--team-accent-soft': team.theme?.accent ? `${team.theme.accent}22` : undefined }}>
      <TeamHeader
        team={team}
        membership={membership}
        managerName={usersById[team.advisorId]?.name}
        onJoin={() => setShowJoinModal(true)}
        hasPendingApplication={hasPendingApplication}
      />

      <div className="tabs" role="tablist" aria-label={`${team.name} sections`}>
        {availableTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={currentTab === tab.key}
            onClick={() => setSearchParams({ tab: tab.key })}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {currentTab === 'about' && <TeamAboutTab team={team} memberCount={memberCount} />}
      {currentTab === 'calendar' && membership && <TeamCalendarTab team={team} canManage={canManage} isManager={isManager} />}
      {currentTab === 'timeoff' && membership && <TeamTimeOffTab team={team} isManager={isManager} />}
      {currentTab === 'members' && membership && <TeamMembersTab team={team} canManage={canManage} isManager={isManager} />}
      {currentTab === 'requests' && membership && <TeamRequestsTab team={team} membership={membership} isManager={isManager} />}
      {currentTab === 'customize' && canManage && <TeamCustomizeTab team={team} />}

      {!membership && (
        <p className="field-hint" style={{ marginTop: '1em' }}>
          Join {team.name} to see its calendar, time off, members, and resource requests.
        </p>
      )}

      {showJoinModal && (
        <Modal title={`Join ${team.name}`} onClose={() => setShowJoinModal(false)}>
          <JoinTeamForm
            team={team}
            hasPendingApplication={hasPendingApplication}
            onJoinWithCode={handleJoinWithCode}
            onApply={handleApply}
            onCancel={() => setShowJoinModal(false)}
          />
        </Modal>
      )}
    </div>
  );
}
