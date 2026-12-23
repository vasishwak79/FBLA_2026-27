// Is a room free? One rule, used everywhere a booking is made or approved: the
// booking form, Admin > Rooms, the assistant, and the store itself, which
// refuses a clash even if a page forgot to check.

/** Do two bookings want the same room at the same time? Back-to-back is fine. */
function overlaps(a, b) {
  return a.roomId === b.roomId && a.date === b.date && a.startTime < b.endTime && b.startTime < a.endTime;
}

/**
 * The bookings that clash with `wanted` ({ id?, roomId, date, startTime, endTime }):
 *  - approved: the room is taken, so `wanted` can't be booked;
 *  - pending: someone else has asked too, and only one of them can be approved.
 */
export function bookingConflicts(bookings, wanted) {
  const clashes = bookings.filter((b) => b.id !== wanted.id && b.status !== 'denied' && overlaps(b, wanted));
  return {
    approved: clashes.filter((b) => b.status === 'approved'),
    pending: clashes.filter((b) => b.status === 'pending'),
  };
}

/** Everything booked or requested in a room on one day, earliest first. */
export function roomSchedule(bookings, roomId, date) {
  return bookings
    .filter((b) => b.roomId === roomId && b.date === date && b.status !== 'denied')
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}
