// The rules behind club equipment: what can be borrowed, who can return it,
// and what's late. Plain functions, no React.
//
// Each record is one thing a school club owns, like one 3D printer. While
// it's borrowed, `item.loan` says who has it and when it's due back
// ({ userId, takenOn, dueOn, purpose }); otherwise it's null. Asking for
// something the club doesn't own is a resource request instead.

import { todayISO } from './date.js';

/** The longest someone can borrow something for. */
export const MAX_LOAN_DAYS = 14;
/** How many past check-outs each item remembers. */
export const MAX_LOAN_HISTORY = 10;

/** Opens the club's Equipment tab. */
export const equipmentLink = (item) => `/teams/${item.teamId}?tab=equipment`;

export function isLate(item, today = todayISO()) {
  return !!item.loan && item.loan.dueOn < today;
}

export const isAvailable = (item) => !item.loan && !item.outOfService;

/** The item's status, as { label, tone }; `tone` is the Badge color. */
export function equipmentStatus(item) {
  if (isLate(item)) return { label: 'Late', tone: 'danger' };
  if (item.loan) return { label: 'Checked out', tone: 'warning' };
  if (item.outOfService) return { label: 'Out of service', tone: 'neutral' };
  return { label: 'Available', tone: 'success' };
}

/** Whoever has it can return it; advisors and officers can check anything back in. */
export function canReturn(item, userId, canManage) {
  return !!item.loan && (canManage || item.loan.userId === userId);
}

/** Everything this person has borrowed, due soonest first. */
export function getMyLoans(state, userId) {
  return state.equipment
    .filter((item) => item.loan?.userId === userId)
    .sort((a, b) => a.loan.dueOn.localeCompare(b.loan.dueOn));
}
