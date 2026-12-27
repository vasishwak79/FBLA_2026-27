import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { sendEmail } from '../utils/emailService.js';
import { firstName } from '../utils/people.js';
import {
  buildResetEmail, createResetCode, isMadeUpAddress, resetCodeProblem, CODE_MINUTES, RESEND_WAIT_SECONDS,
} from '../utils/passwords.js';

/**
 * The "Forgot password?" steps: email a one-time code, then swap the right
 * code for a new password.
 *
 * The code is kept only in this page's memory. It is never saved in the
 * browser or listed in the Settings outbox, so leaving the page cancels it.
 *
 * When no email can arrive (no email service is connected, or the account has
 * a made-up demo address) the code is returned as `shownCode` so the page can
 * display it. That keeps the feature usable in a demo.
 */
export function usePasswordReset() {
  const { state, resetPassword } = useApp();
  const [request, setRequest] = useState(null);

  /** Sends a code to the account with this email. Resolves to { ok, error }. */
  const sendCode = async (email) => {
    const address = email.trim().toLowerCase();
    const user = state.users.find((u) => u.email.toLowerCase() === address);
    if (!user) return { ok: false, error: 'No account found with that email.' };

    // A short wait between emails to the same person, so a button can't flood an inbox.
    if (request?.userId === user.id && !request.shownCode) {
      const wait = Math.ceil((request.sentAt + RESEND_WAIT_SECONDS * 1000 - Date.now()) / 1000);
      if (wait > 0) return { ok: false, error: `Wait ${wait} second${wait === 1 ? '' : 's'} before sending another code.` };
    }

    const code = createResetCode();
    const result = isMadeUpAddress(user.email)
      ? { status: 'preview' }
      : await sendEmail({ toEmail: user.email, toName: firstName(user.name), ...buildResetEmail(user, code) });
    if (result.status === 'failed') return { ok: false, error: `The code could not be emailed. ${result.error}` };

    const now = Date.now();
    setRequest({
      userId: user.id,
      email: user.email,
      code,
      shownCode: result.status === 'preview' ? code : '',
      sentAt: now,
      expiresAt: now + CODE_MINUTES * 60 * 1000,
      tries: 0,
    });
    return { ok: true };
  };

  /** Sets the new password if the code is right. Returns { ok, error }. */
  const finish = (typedCode, password) => {
    const error = resetCodeProblem(request, typedCode);
    if (error) {
      setRequest({ ...request, tries: request.tries + 1 });
      return { ok: false, error };
    }
    resetPassword(request.userId, password);
    setRequest(null);
    return { ok: true };
  };

  return { request, sendCode, finish, startOver: () => setRequest(null) };
}
