// Centralizes "who can do what" so pages/forms never hard-code role checks inline.
//
// Two layers of role live in this app:
//  - A global account role: 'employee' | 'manager' | 'company_admin' | 'super_admin'.
//  - A per-team membership role: 'member' | 'lead' | 'manager'. A user can be a
//    manager of one team and a plain member of another — the membership role,
//    not the account role, is what actually grants team-level power.

import { termsFor } from './terms.js';

/** Find a user's membership record for a specific team, or null. */
export function getMembership(memberships, userId, teamId) {
  return memberships.find((m) => m.userId === userId && m.teamId === teamId) || null;
}

export function getTeamMemberships(memberships, teamId) {
  return memberships.filter((m) => m.teamId === teamId);
}

export function getUserMemberships(memberships, userId) {
  return memberships.filter((m) => m.userId === userId);
}

/** "Manager" / "Team Lead" in a company, "Advisor" / "Officer" in a school (pass the workspace's terms). */
export function teamRoleLabel(role, terms = termsFor(null)) {
  return terms.teamRoles[role] || role;
}

/** Managers and leads can add/edit team content (events, page customization). */
export function canManageTeamContent(role) {
  return role === 'manager' || role === 'lead';
}

/** Only the team's manager can act on resource requests, join applications, and roles. */
export function canManageTeamGovernance(role) {
  return role === 'manager';
}

export function isSuperAdmin(user) {
  return !!user && user.role === 'super_admin';
}

export function isCompanyAdmin(user) {
  return !!user && user.role === 'company_admin';
}

/** Can this user propose a new team within their company? Managers and admins can. */
export function canProposeTeam(user) {
  return !!user && (user.role === 'manager' || user.role === 'company_admin');
}

/**
 * Can this person look through teams they're not on? At a company everyone
 * can. A school's clubs are private: teachers and students only see the ones
 * they're in, and join others with a code. The school admin sees every club.
 */
export function canBrowseTeams(user, terms) {
  return terms.kind !== 'school' || isCompanyAdmin(user);
}

/**
 * The teams (or clubs) this person can see, always within their own company or
 * school. Anywhere that shows teams should use this (or hooks/useVisibleTeams.js)
 * instead of state.teams, so a private club's name never slips out.
 */
export function getVisibleTeams(state, user) {
  const teams = state.teams.filter((t) => t.companyId === user.companyId);
  if (canBrowseTeams(user, termsFor(state.companies.find((c) => c.id === user.companyId)))) return teams;
  return teams.filter((t) => getMembership(state.memberships, user.id, t.id));
}
