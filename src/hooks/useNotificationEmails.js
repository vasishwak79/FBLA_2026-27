import { useEffect, useRef } from 'react';
import { sendEmail, isValidEmail } from '../utils/emailService.js';
import { APP_NAME } from '../utils/terms.js';
import { firstName } from '../utils/people.js';

/**
 * Emails each new notification to the people who turned on "Email me my
 * notifications" in Settings, the moment it's created. With no email service
 * connected the message is kept in their Settings outbox as a preview instead.
 *
 * Commons has no server, so the email is sent from the browser of whoever
 * caused the notification (for example, the manager who forwarded a request).
 * Only notifications created after the app opened are sent, so loading the
 * page or resetting the demo data never sends a flood of old ones.
 */
export function useNotificationEmails(state, dispatch) {
  const openedAt = useRef(Date.now());
  const handled = useRef(new Set());

  useEffect(() => {
    const fresh = state.notifications.filter((n) => (
      !handled.current.has(n.id) && Date.parse(n.createdAt) >= openedAt.current - 1000
    ));
    fresh.forEach((note) => {
      handled.current.add(note.id);
      const user = state.users.find((u) => u.id === note.userId);
      if (!user?.emailNotifications) return;
      const toEmail = user.reminderEmail || user.email;
      if (!isValidEmail(toEmail)) return;

      const subject = `${APP_NAME}: ${note.title}`;
      const body = [
        note.title,
        note.body,
        '',
        `Open it in ${APP_NAME}: ${window.location.origin}${note.link}`,
        '',
        `You get these emails because "Email me my notifications" is turned on in your ${APP_NAME} settings.`,
      ].filter((line, index) => line !== undefined && !(index === 1 && !line)).join('\n');

      sendEmail({ toEmail, toName: firstName(user.name), subject, body }).then((result) => {
        dispatch({
          type: 'LOG_EMAIL',
          entry: {
            userId: user.id,
            toEmail,
            subject,
            body,
            refKeys: [`notification:${note.id}`],
            status: result.status,
            error: result.error || '',
          },
        });
      });
    });
  }, [state.notifications, state.users, dispatch]);
}
