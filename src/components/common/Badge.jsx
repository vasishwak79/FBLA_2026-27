import React from 'react';

/** Small pill used throughout the app for statuses and roles. `tone` picks the color. */
export default function Badge({ tone = 'neutral', children }) {
  return <span className={`badge tone-${tone}`}>{children}</span>;
}

export function equipmentStatusTone(status) {
  return {
    pending_advisor: 'warning',
    pending_admin: 'info',
    approved: 'success',
    denied: 'danger',
  }[status] || 'neutral';
}

export function equipmentStatusLabel(status) {
  return {
    pending_advisor: 'Awaiting advisor',
    pending_admin: 'Awaiting admin',
    approved: 'Approved',
    denied: 'Denied',
  }[status] || status;
}

export function bookingStatusTone(status) {
  return { pending: 'warning', approved: 'success', denied: 'danger' }[status] || 'neutral';
}

export function clubRoleTone(role) {
  return { advisor: 'accent', officer: 'info', member: 'neutral' }[role] || 'neutral';
}
