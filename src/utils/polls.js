// The rules behind club polls: when one is closed, how the votes add up, and
// which polls someone still has to answer. Plain functions, no React.
//
// A poll belongs to one school club. `poll.votes` maps a person's id to the
// option they chose, so each person has exactly one vote and can change it.

import { todayISO } from './date.js';

export const MIN_POLL_OPTIONS = 2;
export const MAX_POLL_OPTIONS = 6;

/** Opens the club's Polls tab. */
export const pollLink = (poll) => `/teams/${poll.teamId}?tab=polls`;

/** Closed by an advisor or officer, or its last day has passed. */
export function isPollClosed(poll, today = todayISO()) {
  return Boolean(poll.closedAt) || (!!poll.closesOn && poll.closesOn < today);
}

export const countVotes = (poll) => Object.keys(poll.votes).length;

/** Each option with its votes: { id, text, votes, percent, isLeading }. */
export function pollResults(poll) {
  const total = countVotes(poll);
  const counts = poll.options.map((option) => Object.values(poll.votes).filter((id) => id === option.id).length);
  const most = Math.max(...counts);
  return poll.options.map((option, i) => ({
    ...option,
    votes: counts[i],
    percent: total ? Math.round((counts[i] / total) * 100) : 0,
    isLeading: most > 0 && counts[i] === most,
  }));
}

/** The outcome in one sentence, for closed polls and notifications. */
export function describePollResult(poll) {
  const leading = pollResults(poll).filter((option) => option.isLeading);
  if (leading.length === 0) return 'Nobody voted.';
  if (leading.length > 1) return `It was a tie between ${leading.map((o) => o.text).join(' and ')}.`;
  return `${leading[0].text} won with ${leading[0].votes} of ${countVotes(poll)} votes.`;
}

/** Open polls first (the ones closing soonest on top), then closed ones, newest first. */
export function sortPolls(polls) {
  return [...polls].sort((a, b) => {
    const [aClosed, bClosed] = [isPollClosed(a), isPollClosed(b)];
    if (aClosed !== bClosed) return aClosed ? 1 : -1;
    if (!aClosed && a.closesOn !== b.closesOn) {
      if (!a.closesOn) return 1;
      if (!b.closesOn) return -1;
      return a.closesOn < b.closesOn ? -1 : 1;
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

/** Open polls in this person's clubs that they haven't voted in yet. */
export function getMyOpenPolls(state, userId) {
  const myTeams = new Set(state.memberships.filter((m) => m.userId === userId).map((m) => m.teamId));
  return sortPolls(state.polls.filter((p) => myTeams.has(p.teamId) && !isPollClosed(p) && !p.votes[userId]));
}
