import { useCallback, useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';

const newestFirst = (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt);

/** The signed-in person's notifications (newest first) and the actions on them. */
export function useNotifications() {
  const { state, dispatch, currentUser } = useApp();
  const userId = currentUser.id;

  const notifications = useMemo(
    () => state.notifications.filter((n) => n.userId === userId).sort(newestFirst),
    [state.notifications, userId]
  );
  const unreadCount = notifications.filter((n) => !n.read).length;

  const markRead = useCallback((ids) => dispatch({ type: 'MARK_NOTIFICATIONS_READ', userId, ids }), [dispatch, userId]);
  const markAllRead = useCallback(() => dispatch({ type: 'MARK_NOTIFICATIONS_READ', userId }), [dispatch, userId]);
  const clearRead = useCallback(() => dispatch({ type: 'CLEAR_READ_NOTIFICATIONS', userId }), [dispatch, userId]);

  return { notifications, unreadCount, markRead, markAllRead, clearRead };
}
