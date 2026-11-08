import React, { useState } from 'react';
import { CheckCheck, Trash2 } from 'lucide-react';
import { useNotifications } from '../hooks/useNotifications.js';
import { toISODate, todayISO } from '../utils/date.js';
import NotificationList from '../components/notifications/NotificationList.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
];

export default function NotificationsPage() {
  const { notifications, unreadCount, markRead, markAllRead, clearRead } = useNotifications();
  const [filter, setFilter] = useState('all');

  const shown = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;
  const today = todayISO();
  const groups = [
    { key: 'today', title: 'Today', items: shown.filter((n) => toISODate(new Date(n.createdAt)) === today) },
    { key: 'earlier', title: 'Earlier', items: shown.filter((n) => toISODate(new Date(n.createdAt)) !== today) },
  ].filter((group) => group.items.length > 0);
  const readCount = notifications.length - unreadCount;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Notifications</h1>
          <p className="subtitle">Decisions on your requests, things waiting for your approval, and questions moving up the chain.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="ghost" onClick={markAllRead} disabled={unreadCount === 0}>
            <CheckCheck size={15} aria-hidden="true" /> Mark all as read
          </button>
          <button type="button" className="ghost" onClick={clearRead} disabled={readCount === 0}>
            <Trash2 size={15} aria-hidden="true" /> Clear read
          </button>
        </div>
      </div>

      <div className="filter-toggle" role="group" aria-label="Show">
        {FILTERS.map((option) => (
          <button
            key={option.key}
            type="button"
            aria-pressed={filter === option.key}
            onClick={() => setFilter(option.key)}
          >
            {option.label}
            {option.key === 'unread' && unreadCount > 0 && <span className="filter-count"><span className="sr-only">, </span>{unreadCount}</span>}
          </button>
        ))}
      </div>

      {groups.length === 0 ? (
        <EmptyState
          title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
          description="When someone approves your request, asks you a question, or adds you to a chat, it shows up here."
        />
      ) : (
        groups.map((group) => (
          <section key={group.key} className="notification-group" aria-labelledby={`notifications-${group.key}`}>
            <h2 id={`notifications-${group.key}`}>{group.title}</h2>
            <div className="card notification-card">
              <NotificationList notifications={group.items} onOpen={(n) => markRead([n.id])} />
            </div>
          </section>
        ))
      )}
    </div>
  );
}
