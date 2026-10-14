import { useCallback, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { sendEmail } from '../utils/emailService.js';
import {
  getReminderPrefs, findDueReminders, collectUpcoming, buildDigestEmail, describeEmailResult,
} from '../utils/reminders.js';

/**
 * Returns `send({ subject, body, refKeys })`: emails the signed-in user at
 * their reminder address and records the outcome in the outbox (state.emailLog).
 */
export function useSendEmail() {
  const { dispatch, currentUser } = useApp();

  return useCallback(async ({ subject, body, refKeys = [] }) => {
    const toEmail = getReminderPrefs(currentUser).email;
    const result = await sendEmail({ toEmail, toName: currentUser.name, subject, body });
    dispatch({
      type: 'LOG_EMAIL',
      entry: { userId: currentUser.id, toEmail, subject, body, refKeys, status: result.status, error: result.error || '' },
    });
    return { ...result, toEmail };
  }, [dispatch, currentUser]);
}

/**
 * Returns `runDigest({ includeAlreadySent })`: gathers the user's upcoming
 * items into one email. Resolves to the send result, or null if there was
 * nothing to send.
 */
export function useRunDigest() {
  const { state, currentUser } = useApp();
  const send = useSendEmail();

  return useCallback(async ({ includeAlreadySent = false } = {}) => {
    const items = includeAlreadySent
      ? collectUpcoming(state, currentUser, getReminderPrefs(currentUser).leadDays)
      : findDueReminders(state, currentUser);
    if (items.length === 0) return null;
    const email = buildDigestEmail(currentUser, items);
    return send({ ...email, refKeys: items.map((item) => item.key) });
  }, [state, currentUser, send]);
}

/**
 * Mounted once in the app shell. There is no server to send mail on a
 * schedule, so the check happens when a person opens the app: if reminders
 * are on and something new has come within their lead time, one digest goes out.
 */
export function useReminderDigestOnOpen() {
  const { currentUser, pushToast } = useApp();
  const runDigest = useRunDigest();
  const checkedForUser = useRef(null);

  useEffect(() => {
    // Once per person per visit. The ref also stops React StrictMode's
    // double-run of effects in development from sending two emails.
    if (!currentUser || checkedForUser.current === currentUser.id) return;
    checkedForUser.current = currentUser.id;
    if (!getReminderPrefs(currentUser).enabled) return;

    runDigest().then((result) => {
      if (result) pushToast(describeEmailResult(result));
    });
  }, [currentUser, runDigest, pushToast]);
}
