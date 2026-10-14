// Email delivery for reminders.
//
// This app has no server of its own, so real delivery goes through EmailJS
// (https://www.emailjs.com), a service built for sending mail straight from a
// browser. It is switched on by three values in a `.env.local` file — see
// `.env.example` and the README for setup.
//
// When those values are missing the app runs in PREVIEW mode: nothing leaves
// the browser, and the message is kept in the in-app outbox (Settings) so the
// feature can still be demonstrated — and so a demo never depends on wifi.

const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';

const config = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || '',
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '',
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '',
};

export function isEmailConfigured() {
  return Boolean(config.serviceId && config.templateId && config.publicKey);
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((value || '').trim());
}

/**
 * Send one email. Resolves to:
 *   { status: 'sent' }              delivered to the email service
 *   { status: 'preview' }           no service connected; nothing was sent
 *   { status: 'failed', error }     the service refused it or the network is down
 * It never throws, so callers can always record the outcome.
 */
export async function sendEmail({ toEmail, toName, subject, body }) {
  if (!isValidEmail(toEmail)) {
    return { status: 'failed', error: 'That email address does not look right.' };
  }
  if (!isEmailConfigured()) {
    return { status: 'preview' };
  }

  try {
    const response = await fetch(EMAILJS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: config.serviceId,
        template_id: config.templateId,
        user_id: config.publicKey,
        // These names must match the {{variables}} used in the EmailJS template.
        template_params: { to_email: toEmail.trim(), to_name: toName, subject, message: body },
      }),
    });
    if (!response.ok) {
      const detail = await response.text();
      return { status: 'failed', error: detail || `The email service answered with ${response.status}.` };
    }
    return { status: 'sent' };
  } catch {
    return { status: 'failed', error: 'Could not reach the email service. Check your internet connection.' };
  }
}

/** A mailto: link carrying the same message, for sending it by hand from a mail app. */
export function buildMailtoLink({ toEmail, subject, body }) {
  return `mailto:${encodeURIComponent(toEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
