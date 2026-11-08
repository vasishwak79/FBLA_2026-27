import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { getUserMemberships, teamRoleLabel } from '../utils/permissions.js';
import { termsFor } from '../utils/terms.js';

const PAGE_NAMES = [
  ['/chats', 'Chat'],
  ['/questions', 'Questions'],
  ['/notifications', 'Notifications'],
  ['/teams', 'Teams'],
  ['/planner', 'Planner'],
  ['/rooms', 'Rooms'],
  ['/directory', 'People directory'],
  ['/settings', 'Settings'],
  ['/admin', 'Admin'],
  ['/super', 'Platform admin'],
];

function pageNameFor(pathname, teamsById) {
  const teamMatch = pathname.match(/^\/teams\/([^/]+)/);
  if (teamMatch && teamsById[teamMatch[1]]) return `${teamsById[teamMatch[1]].name} team`;
  const found = PAGE_NAMES.find(([prefix]) => pathname.startsWith(prefix));
  return found ? found[1] : 'Home';
}

/** Who is asking and from where — sent along with each question so answers fit the person. */
export function useAssistantContext() {
  const { state, currentUser, companiesById, teamsById } = useApp();
  const { pathname } = useLocation();

  return useMemo(() => {
    const company = companiesById[currentUser.companyId];
    const terms = termsFor(company);
    const teamRoles = getUserMemberships(state.memberships, currentUser.id)
      .map((m) => `${teamRoleLabel(m.role, terms)} of ${teamsById[m.teamId]?.name}`)
      .join(', ');
    return {
      userName: currentUser.name,
      role: terms.roles[currentUser.role] || currentUser.role,
      workspaceKind: company ? terms.kind : '',
      teamRoles,
      company: companiesById[currentUser.companyId]?.name || '',
      page: pageNameFor(pathname, teamsById),
    };
  }, [state.memberships, currentUser, companiesById, teamsById, pathname]);
}

/** The last few messages of a group chat as [{ name, text }], oldest first. */
export function buildChatTranscript(state, usersById, groupId, limit = 15) {
  return state.chatMessages
    .filter((m) => m.groupId === groupId)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
    .slice(-limit)
    .map((m) => ({ name: usersById[m.senderId]?.name || 'Someone', text: m.text }));
}

/** Event the assistant panel fires to place a drafted reply in a chat's message box. */
export const INSERT_DRAFT_EVENT = 'companyhub:insert-draft';
