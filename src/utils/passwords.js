// Password rules, and the one-time codes used by "Forgot password?".
// Plain functions; the steps themselves are in hooks/usePasswordReset.js.

import { APP_NAME } from './terms.js';
import { firstName } from './people.js';

export const MIN_PASSWORD_LENGTH = 6;
export const CODE_LENGTH = 6;
export const CODE_MINUTES = 15;
export const MAX_CODE_TRIES = 5;
export const RESEND_WAIT_SECONDS = 60;

/** What's wrong with a new password and its repeat, or '' if both are fine. */
export function newPasswordProblem(password, repeated) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Your new password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (password !== repeated) return "The two new passwords don't match.";
  return '';
}

/** A random code such as "042917", from the browser's secure random numbers. */
export function createResetCode() {
  const [number] = window.crypto.getRandomValues(new Uint32Array(1));
  return String(number % 10 ** CODE_LENGTH).padStart(CODE_LENGTH, '0');
}

/**
 * Checks a typed code against a reset request ({ code, expiresAt, tries }).
 * Returns '' when it's right, or the reason it isn't.
 */
export function resetCodeProblem(request, typed) {
  if (Date.now() > request.expiresAt) return 'That code has expired. Send a new one below.';
  if (request.tries >= MAX_CODE_TRIES) return 'Too many wrong codes. Send a new one below.';
  if (typed.replace(/\s/g, '') !== request.code) return "That code isn't right. Use the newest code and try again.";
  return '';
}

/**
 * The demo people have made-up addresses. ".example" and ".test" are reserved
 * endings that can never receive mail, so there is no point emailing them.
 */
export function isMadeUpAddress(email) {
  return /\.(example|test)$/i.test(email.trim());
}

export function buildResetEmail(user, code) {
  return {
    subject: `Your ${APP_NAME} password code`,
    body: [
      `Hi ${firstName(user.name)},`,
      '',
      `Your code to set a new ${APP_NAME} password is: ${code}`,
      '',
      `It works for ${CODE_MINUTES} minutes. If you didn't ask for this, you can ignore this email and your password stays the same.`,
    ].join('\n'),
  };
}
