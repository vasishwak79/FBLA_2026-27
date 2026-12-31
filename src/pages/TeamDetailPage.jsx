import React, { useMemo, useState } from 'react';
import { useParams, useSearchParams, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { getMembership, getTeamMemberships, canBrowseTeams, canManageTeamContent, canManageTeamGovernance } from '../utils/permissions.js';
import TeamHeader from '../components/team/TeamHeader.jsx';
import TeamAboutTab from '../components/team/TeamAboutTab.jsx';
import TeamCalendarTab from '../components/team/TeamCalendarTab.jsx';
import TeamTasksTab from '../components/team/TeamTasksTab.jsx';
import TeamPollsTab from '../components/team/TeamPollsTab.jsx';
import TeamEquipmentTab from '../components/team/TeamEquipmentTab.jsx';
import TeamMembersTab from '../components/team/TeamMembersTab.jsx';
import TeamRequestsTab from '../components/team/TeamRequestsTab.jsx';
import TeamTimeOffTab from '../components/team/TeamTimeOffTab.jsx';
import TeamCustomizeTab from '../components/team/TeamCustomizeTab.jsx';
import Modal from '../components/common/Modal.jsx';
import JoinClubModal from '../components/team/JoinClubModal.jsx';
import JoinTeamForm from '../forms/JoinTeamForm.jsx';
import { useTerms } from '../hooks/useTerms.js';
import { useVisibleTeams } from '../hooks/useVisibleTeams.js';

export default function TeamDetailPage() {
  const { teamId } = useParams();
  const { state, dispatch, currentUser, usersById, pushToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showJoinModal, setShowJoinModal] = useState(false);
  const t = useTerms();
  const isSchool = t.kind === 'school';

  // A team you can't see (another company's, or a school club you're not in) simply doesn't exist for you.
  const visibleTeams = useVisibleTeams();
  const team = visibleTeams.find((t) => t.id === teamId);
  const membership = team ? getMembership(state.memberships, currentUser.id, team.id) : null;
  const memberCount = team ? getTeamMemberships(state.memberships, team.id).length : 0;
  // The manager/advisor first, then leads/officers, for the page's Leaders section.
  const leaders = useMemo(() => (team
    ? getTeamMemberships(state.memberships, team.id)
      .filter((m) => m.role === 'manager' || m.role === 'lead')
      .map((m) => ({ user: usersById[m.userId], role: m.role }))
      .filter((m) => m.user)
      .sort((a, b) => (a.role === b.role ? a.user.name.localeCompare(b.user.name) : a.role === 'manager' ? -1 : 1))
    : []), [state.memberships, team, usersById]);
  const canManage = !!membership && canManageTeamContent(membership.role);
  const isManager = !!membership && canManageTeamGovernance(membership.role);
  const hasPendingApplication = team
    ? state.teamJoinRequests.some((r) => r.userId === currentUser.id && r.teamId === team.id && r.status === 'pending')
    : false;

  const availableTabs = useMemo(() => {
    const tabs = [{ key: 'about', label: 'Home' }];
    if (membership) {
      tabs.push({ key: 'calendar', label: 'Calendar' });
      // Task boards and time off are for work; school clubs have polls and equipment instead.
      if (isSchool) {
        tabs.push({ key: 'polls', label: 'Polls' });
        tabs.push({ key: 'equipment', label: 'Equipment' });
      } else {
        tabs.push({ key: 'tasks', label: 'Tasks' });
        tabs.push({ key: 'timeoff', label: 'Time Off' });
      }
      tabs.push({ key: 'members', label: 'Members' });
      tabs.push({ key: 'requests', label: isSchool ? 'Requests' : 'Resource Requests' });
    }
    if (canManage) tabs.push({ key: 'customize', label: 'Edit page' });
    return tabs;
  }, [membership, canManage, isSchool]);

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
    pushToast(`Application sent. The ${t.leader} will review it.`);
    setShowJoinModal(false);
  };

  return (
    <div
      style={{
        '--team-accent': team.theme?.accent,
        '--team-accent-soft': team.theme?.accent ? `${team.theme.accent}22` : undefined,
        // Team colors are picked to carry white text (banner, icons, today's date).
        '--team-accent-contrast': team.theme?.accent ? '#ffffff' : undefined,
      }}
    >
      <TeamHeader
        team={team}
        backLabel={`${canBrowseTeams(currentUser, t) ? 'All' : 'My'} ${t.groups}`}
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

      {currentTab === 'about' && <TeamAboutTab team={team} leaders={leaders} memberCount={memberCount} />}
      {currentTab === 'calendar' && membership && <TeamCalendarTab team={team} canManage={canManage} isManager={isManager} />}
      {currentTab === 'tasks' && membership && <TeamTasksTab team={team} canManage={canManage} />}
      {currentTab === 'polls' && membership && <TeamPollsTab team={team} canManage={canManage} />}
      {currentTab === 'equipment' && membership && <TeamEquipmentTab team={team} canManage={canManage} />}
      {currentTab === 'timeoff' && membership && <TeamTimeOffTab team={team} isManager={isManager} />}
      {currentTab === 'members' && membership && <TeamMembersTab team={team} canManage={canManage} isManager={isManager} />}
      {currentTab === 'requests' && membership && <TeamRequestsTab team={team} membership={membership} isManager={isManager} />}
      {currentTab === 'customize' && canManage && <TeamCustomizeTab team={team} leaders={leaders} memberCount={memberCount} />}

      {!membership && (
        <p className="field-hint" style={{ marginTop: '1em' }}>
          {isSchool
            ? `Join ${team.name} to see its calendar, polls, equipment, members, and requests.`
            : `Join ${team.name} to see its calendar, tasks, time off, members, and resource requests.`}
        </p>
      )}

      {showJoinModal && isSchool && <JoinClubModal onClose={() => setShowJoinModal(false)} />}
      {showJoinModal && !isSchool && (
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
