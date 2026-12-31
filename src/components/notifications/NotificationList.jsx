import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bell, Inbox, CircleCheck, CircleX, MessageCircleQuestion, CornerRightUp, MessageSquare, Users, CalendarDays, UserCheck, ListTodo, Vote, Package,
} from 'lucide-react';
import { formatRelativeTime } from '../../utils/date.js';

// Each kind of notification (set in utils/notifications.js) gets an icon and a color.
const KIND_ICONS = {
  request: Inbox,
  approved: CircleCheck,
  denied: CircleX,
  question: MessageCircleQuestion,
  answer: MessageCircleQuestion,
  referral: CornerRightUp,
  chat: MessageSquare,
  team: Users,
  event: CalendarDays,
  task: ListTodo,
  poll: Vote,
  equipment: Package,
  account: UserCheck,
};

/** A list of notifications; opening one follows its link and marks it read. Used by the bell panel and the page. */
export default function NotificationList({ notifications, onOpen }) {
  return (
    <ul className="notification-list">
      {notifications.map((n) => {
        const Icon = KIND_ICONS[n.kind] || Bell;
        return (
          <li key={n.id}>
            <Link
              to={n.link}
              className={`notification-item${n.read ? '' : ' is-unread'}`}
              onClick={() => onOpen(n)}
            >
              <span className={`notification-icon kind-${n.kind}`} aria-hidden="true">
                <Icon size={16} />
              </span>
              <span className="notification-text">
                <span className="notification-title">
                  {!n.read && <span className="sr-only">Unread: </span>}
                  {n.title}
                </span>
                {n.body && <span className="notification-body">{n.body}</span>}
                <time className="notification-time" dateTime={n.createdAt}>{formatRelativeTime(n.createdAt)}</time>
              </span>
              {!n.read && <span className="notification-dot" aria-hidden="true" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
