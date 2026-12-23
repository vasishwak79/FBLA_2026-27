// Date helpers shared by the team calendar and the personal planner.

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LABELS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Format a Date (or yyyy-mm-dd string) as yyyy-mm-dd, local time. */
export function toISODate(date) {
  const d = typeof date === 'string' ? new Date(`${date}T00:00:00`) : date;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayISO() {
  return toISODate(new Date());
}

/** "2026-11-14" + 3 -> "2026-11-17". */
export function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00`);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/** Human-friendly date, e.g. "Tue, Sep 8". */
export function formatFriendlyDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatFullDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

export function formatTimeRange(start, end) {
  if (!start) return '';
  return end ? `${start} – ${end}` : start;
}

/** "14:30" -> "2:30 PM", in the person's own clock format. */
export function formatClock(time) {
  if (!time) return '';
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** Build a 6x7 grid of ISO date strings for the calendar month containing `anchorISO`. */
export function buildMonthGrid(anchorISO) {
  const anchor = new Date(`${anchorISO}T00:00:00`);
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay();

  // Step by calendar day, not by 24-hour chunks: on a daylight-saving change a
  // day is 23 or 25 hours long, and adding milliseconds would repeat or skip a date.
  const days = [];
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(year, month, 1 - startOffset + i);
    days.push({
      iso: toISODate(d),
      day: d.getDate(),
      inCurrentMonth: d.getMonth() === month,
      isToday: toISODate(d) === todayISO(),
    });
  }
  return days;
}

export function shiftMonth(anchorISO, delta) {
  const d = new Date(`${anchorISO}T00:00:00`);
  d.setMonth(d.getMonth() + delta, 1);
  return toISODate(d);
}

export function monthLabel(anchorISO) {
  const d = new Date(`${anchorISO}T00:00:00`);
  return `${MONTH_LABELS[d.getMonth()]} ${d.getFullYear()}`;
}

export function sortByDateThenTime(a, b, dateKey = 'date', timeKey = 'startTime') {
  if (a[dateKey] !== b[dateKey]) return a[dateKey] < b[dateKey] ? -1 : 1;
  const at = a[timeKey] || '';
  const bt = b[timeKey] || '';
  return at < bt ? -1 : at > bt ? 1 : 0;
}

/** Relative "time ago" for chat timestamps (ISO datetime string). */
export function formatRelativeTime(isoDateTime) {
  if (!isoDateTime) return '';
  const then = new Date(isoDateTime).getTime();
  const diffSec = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(isoDateTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** Every ISO date from start to end, inclusive (used to paint multi-day time off). */
export function eachDayInRange(startISO, endISO) {
  const days = [];
  const cursor = new Date(`${startISO}T00:00:00`);
  const end = new Date(`${endISO}T00:00:00`);
  while (cursor <= end && days.length < 366) {
    days.push(toISODate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

/** "Thu, Oct 15" for one day, "Thu, Oct 15 – Fri, Oct 16" for a span. */
export function formatDateRange(startISO, endISO) {
  if (!endISO || startISO === endISO) return formatFriendlyDate(startISO);
  return `${formatFriendlyDate(startISO)} – ${formatFriendlyDate(endISO)}`;
}

/** "Oct 14, 3:40 PM": a date with a time of day, for message threads. */
export function formatDateTime(isoDateTime) {
  if (!isoDateTime) return '';
  return new Date(isoDateTime).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}
