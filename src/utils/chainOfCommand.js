// Who sits above whom. One rule, used by questions and by notifications:
// a question goes to the person directly above you, and that person can
// refer it one level further up.
//
//   team member or lead  ->  that team's manager  ->  company admin
//   team manager, or someone on no team           ->  company admin
//   company admin                                 ->  (top of the chain)
// In a school the same chain reads: student -> club advisor -> school admin.

import { termsFor } from './terms.js';

/** Approved company admins of one company. */
export function getCompanyAdmins(users, companyId) {
  return users.filter((u) => u.role === 'company_admin' && u.companyId === companyId && u.status === 'approved');
}

/** Ids of the people who manage a team (membership role "manager"). */
export function getTeamManagerIds(memberships, teamId) {
  return memberships.filter((m) => m.teamId === teamId && m.role === 'manager').map((m) => m.userId);
}

/**
 * The steps above `user` for something about `teamId` (or nothing team-specific
 * when teamId is empty), nearest first. Each step is { level, userId, teamId }.
 * An empty list means the user is the top of their company's chain.
 */
export function getChainOfCommand(state, user, teamId) {
  if (!user || user.role === 'company_admin') return [];
  const steps = [];

  if (teamId) {
    const membership = state.memberships.find((m) => m.userId === user.id && m.teamId === teamId);
    if (membership && membership.role !== 'manager') {
      const managerId = getTeamManagerIds(state.memberships, teamId).find((id) => id !== user.id);
      if (managerId) steps.push({ level: 'manager', userId: managerId, teamId });
    }
  }

  const admin = getCompanyAdmins(state.users, user.companyId)[0];
  if (admin && admin.id !== user.id) steps.push({ level: 'admin', userId: admin.id, teamId: null });
  return steps;
}

/** A short label for where someone sits in the chain, e.g. "Engineering manager" or "FBLA advisor". */
export function describeChainRole(state, userId, teamId) {
  const user = state.users.find((u) => u.id === userId);
  if (!user) return '';
  const terms = termsFor(state.companies.find((c) => c.id === user.companyId));
  if (user.role === 'company_admin') return terms.Admin;
  const team = state.teams.find((t) => t.id === teamId);
  if (team && getTeamManagerIds(state.memberships, team.id).includes(userId)) return `${team.name} ${terms.leader}`;
  return user.title || terms.roles[user.role];
}
