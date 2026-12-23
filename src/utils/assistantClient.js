// Browser side of the AI assistant. Talks to POST /api/assistant (see
// server/assistantApi.js) and falls back to the offline helper whenever the
// AI can't answer, so the assistant always says something useful.

import { offlineHelpAnswer, offlineReplySuggestion, findHelpArticle, offlineInboxAnswer } from './offlineAssistant.js';

const OFFLINE_REASONS = {
  not_configured: 'The AI service is not set up, so this answer comes from the built-in help guide.',
  rate_limited: 'The free AI limit has been reached for now, so this answer comes from the built-in help guide.',
  offline: 'The AI service could not be reached, so this answer comes from the built-in help guide.',
};
const DATA_NOTE = "Answered straight from your Commons data, since the AI service isn't available right now.";

async function callAssistantApi(payload) {
  try {
    const response = await fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && (data.text || data.action)) return { ok: true, text: data.text || '', action: data.action || null };
    return { ok: false, reason: data.error === 'not_configured' || data.error === 'rate_limited' ? data.error : 'offline' };
  } catch {
    return { ok: false, reason: 'offline' };
  }
}

/**
 * Ask a help question, or ask the assistant to do something. `messages` is
 * the conversation so far ([{ role: 'user' | 'assistant', text }]), ending
 * with the new question. `tools` names the actions this person may ask for
 * and `workspace` describes their teams, rooms, and inbox
 * (utils/assistantActions.js). `inbox` (utils/inbox.js) stays in the
 * browser: it answers "any messages / pending requests?" if the AI can't.
 * Resolves to { text, action?, link?, source: 'ai' | 'offline', note? }, where
 * `action` is { name, args } for the app to show as a confirmation card.
 */
export async function askForHelp({ messages, context, tools = [], workspace = '', inbox = null }) {
  const result = await callAssistantApi({ mode: 'help', messages, context, tools, workspace });
  if (result.ok) return { text: result.text, action: result.action, source: 'ai' };
  const question = messages[messages.length - 1]?.text || '';
  // Questions about the person's own messages and requests don't need the AI.
  const fromData = offlineInboxAnswer(question, inbox);
  if (fromData) return { text: fromData.text, link: fromData.link, source: 'offline', note: DATA_NOTE };
  // Otherwise, point to the right page so the person can do it themselves.
  return {
    text: offlineHelpAnswer(question),
    link: findHelpArticle(question)?.link || null,
    source: 'offline',
    note: OFFLINE_REASONS[result.reason],
  };
}

/**
 * Draft a reply for a group chat. `transcript` is [{ name, text }], oldest
 * first; `instructions` is optional ("say I'll be 10 minutes late").
 * Resolves to { text, source: 'ai' | 'offline', note? }.
 */
export async function draftChatReply({ transcript, replierName, instructions, context }) {
  const lines = transcript.map((m) => `${m.name}: ${m.text}`).join('\n');
  const request = [
    `Group chat transcript (oldest first):\n${lines || '(no messages yet)'}`,
    `Write the next message for ${replierName} to send.`,
    instructions ? `${replierName}'s instructions for the reply: ${instructions}` : '',
  ].filter(Boolean).join('\n\n');

  const result = await callAssistantApi({ mode: 'draft', messages: [{ role: 'user', text: request }], context });
  if (result.ok) return { text: result.text, source: 'ai' };

  const lastFromOthers = [...transcript].reverse().find((m) => m.name !== replierName);
  return {
    text: offlineReplySuggestion(lastFromOthers?.text),
    source: 'offline',
    note: 'AI drafting is unavailable right now, so this is a simple suggested reply.',
  };
}
