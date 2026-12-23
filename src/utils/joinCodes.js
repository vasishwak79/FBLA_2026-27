import { getMembership } from './permissions.js';

/**
 * At a school the code alone says which club someone is joining, because there
 * is no list of clubs to pick from. Returns { club } if they can join it, or
 * { error } with the reason they can't.
 */
export function findClubByCode(state, user, typed) {
  const code = typed.trim().toUpperCase();
  const matches = (record) => record?.joinCode?.toUpperCase() === code;

  const club = state.teams.find((t) => t.companyId === user.companyId && matches(t));
  if (!club) {
    const school = state.companies.find((c) => c.id === user.companyId);
    return {
      error: matches(school)
        ? "That's the code for your school, and you're already in it. Each club has its own code."
        : "That code doesn't match a club at your school. Check it with the club's advisor or an officer.",
    };
  }
  if (getMembership(state.memberships, user.id, club.id)) return { error: `You're already in ${club.name}.` };
  if (state.teamJoinRequests.some((r) => r.userId === user.id && r.teamId === club.id && r.status === 'pending')) {
    return { error: `You've already applied to ${club.name}. Its advisor hasn't decided yet.` };
  }
  return { club };
}
