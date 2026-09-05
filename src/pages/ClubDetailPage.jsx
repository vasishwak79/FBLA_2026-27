import React, { useMemo, useState } from 'react';
import { useParams, useSearchParams, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { getMembership, getClubMemberships, canManageClubContent, canManageClubGovernance } from '../utils/permissions.js';
import ClubHeader from '../components/club/ClubHeader.jsx';
import ClubAboutTab from '../components/club/ClubAboutTab.jsx';
import ClubCalendarTab from '../components/club/ClubCalendarTab.jsx';
import ClubMembersTab from '../components/club/ClubMembersTab.jsx';
import ClubRequestsTab from '../components/club/ClubRequestsTab.jsx';
import ClubCustomizeTab from '../components/club/ClubCustomizeTab.jsx';
import Modal from '../components/common/Modal.jsx';
import JoinClubForm from '../forms/JoinClubForm.jsx';

export default function ClubDetailPage() {
  const { clubId } = useParams();
  const { state, dispatch, currentUser, usersById, pushToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showJoinModal, setShowJoinModal] = useState(false);

  const club = state.clubs.find((c) => c.id === clubId && c.status === 'approved');
  const membership = club ? getMembership(state.memberships, currentUser.id, club.id) : null;
  const memberCount = club ? getClubMemberships(state.memberships, club.id).length : 0;
  const canManage = !!membership && canManageClubContent(membership.role);
  const isAdvisor = !!membership && canManageClubGovernance(membership.role);
  const hasPendingApplication = club
    ? state.clubJoinRequests.some((r) => r.userId === currentUser.id && r.clubId === club.id && r.status === 'pending')
    : false;

  const availableTabs = useMemo(() => {
    const tabs = [{ key: 'about', label: 'About' }];
    if (membership) {
      tabs.push({ key: 'calendar', label: 'Calendar' });
      tabs.push({ key: 'members', label: 'Members' });
      tabs.push({ key: 'requests', label: 'Equipment Requests' });
    }
    if (canManage) tabs.push({ key: 'customize', label: 'Customize' });
    return tabs;
  }, [membership, canManage]);

  const activeTab = searchParams.get('tab');
  const currentTab = availableTabs.some((t) => t.key === activeTab) ? activeTab : availableTabs[0].key;

  if (!club) return <Navigate to="/clubs" replace />;

  const handleJoinWithCode = (code) => {
    dispatch({ type: 'JOIN_CLUB_WITH_CODE', userId: currentUser.id, clubId: club.id, code });
    pushToast(`Joined ${club.name}!`);
    setShowJoinModal(false);
  };

  const handleApply = (message) => {
    dispatch({ type: 'REQUEST_JOIN_CLUB', userId: currentUser.id, clubId: club.id, message });
    pushToast('Application sent — the advisor will review it.');
    setShowJoinModal(false);
  };

  return (
    <div style={{ '--club-accent': club.theme?.accent, '--club-accent-soft': club.theme?.accentSoft }}>
      <ClubHeader
        club={club}
        membership={membership}
        advisorName={usersById[club.advisorId]?.name}
        onJoin={() => setShowJoinModal(true)}
        hasPendingApplication={hasPendingApplication}
      />

      <div className="tabs" role="tablist" aria-label={`${club.name} sections`}>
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

      {currentTab === 'about' && <ClubAboutTab club={club} memberCount={memberCount} />}
      {currentTab === 'calendar' && membership && <ClubCalendarTab club={club} canManage={canManage} />}
      {currentTab === 'members' && membership && <ClubMembersTab club={club} canManage={canManage} isAdvisor={isAdvisor} />}
      {currentTab === 'requests' && membership && <ClubRequestsTab club={club} membership={membership} isAdvisor={isAdvisor} />}
      {currentTab === 'customize' && canManage && <ClubCustomizeTab club={club} />}

      {!membership && (
        <p className="field-hint" style={{ marginTop: '1em' }}>
          Join {club.name} to see its calendar, members, and equipment requests.
        </p>
      )}

      {showJoinModal && (
        <Modal title={`Join ${club.name}`} onClose={() => setShowJoinModal(false)}>
          <JoinClubForm
            club={club}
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
