// Centralizes "who can do what" so pages/forms never hard-code role checks inline.

/** Find a user's membership record for a specific club, or null. */
export function getMembership(memberships, userId, clubId) {
  return memberships.find((m) => m.userId === userId && m.clubId === clubId) || null;
}

export function getClubMemberships(memberships, clubId) {
  return memberships.filter((m) => m.clubId === clubId);
}

export function getUserMemberships(memberships, userId) {
  return memberships.filter((m) => m.userId === userId);
}

export function clubRoleLabel(role) {
  return { advisor: 'Advisor', officer: 'Officer', member: 'Member' }[role] || role;
}

/** Advisors and officers can add/edit club content (events, page customization). */
export function canManageClubContent(role) {
  return role === 'advisor' || role === 'officer';
}

/** Only the advisor can act on equipment requests and hand out officer roles. */
export function canManageClubGovernance(role) {
  return role === 'advisor';
}

export function isSiteAdmin(user) {
  return !!user && user.role === 'admin';
}

export function isApproved(user) {
  return !!user && user.status === 'approved';
}
