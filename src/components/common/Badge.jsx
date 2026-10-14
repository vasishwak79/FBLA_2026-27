import React from 'react';

/** Small pill used throughout the app for statuses and roles. `tone` picks the color. */
export default function Badge({ tone = 'neutral', children }) {
  return <span className={`badge tone-${tone}`}>{children}</span>;
}

export function resourceStatusTone(status) {
  return {
    pending_manager: 'warning',
    pending_admin: 'info',
    approved: 'success',
    denied: 'danger',
  }[status] || 'neutral';
}

export function resourceStatusLabel(status) {
  return {
    pending_manager: 'Awaiting manager',
    pending_admin: 'Awaiting admin',
    approved: 'Approved',
    denied: 'Denied',
  }[status] || status;
}

export function bookingStatusTone(status) {
  return { pending: 'warning', approved: 'success', denied: 'danger' }[status] || 'neutral';
}

export function teamRoleTone(role) {
  return { manager: 'accent', lead: 'info', member: 'neutral' }[role] || 'neutral';
}

export function accountRoleTone(role) {
  return { super_admin: 'accent', company_admin: 'accent', manager: 'info', employee: 'neutral' }[role] || 'neutral';
}
