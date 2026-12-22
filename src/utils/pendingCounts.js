// How many things are waiting on an admin. Used for the badges in the
// sidebar and admin tabs, and for the "Needs your review" cards on Home.

/** Everything waiting on one company's (or school's) admin, by admin section. */
export function countAdminPending(state, companyId) {
  return {
    accounts: state.users.filter((u) => u.companyId === companyId && u.status === 'pending').length,
    teams: state.teamRequests.filter((r) => r.companyId === companyId && r.status === 'pending').length,
    requests: state.resourceRequests.filter((r) => r.companyId === companyId && r.status === 'pending_admin').length,
    rooms: state.roomBookings.filter((b) => b.companyId === companyId && b.status === 'pending').length,
    timeoff: state.leaveRequests.filter((l) => l.companyId === companyId && l.status === 'pending' && l.approverRole === 'admin').length,
  };
}

/** New schools and organizations waiting on the platform owner. */
export function countPendingRegistrations(users) {
  return users.filter((u) => u.role === 'company_admin' && u.status === 'pending').length;
}
