// The assistant's backup brain: used when the AI service is not set up, is
// over its free limit, or there is no internet. It matches questions to the
// help guide by keyword, answers "do I have any messages / pending
// requests / tasks?" (or, at a school, "is a 3D printer free?") from the person's
// own data, and suggests simple chat replies from templates.

import { HELP_ARTICLES } from '../data/helpGuide.js';
import { formatFriendlyDate } from './date.js';
import { oneLine, plural } from './inbox.js';

function normalize(text) {
  return ` ${text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ')} `;
}

/** Best-matching help article for a question, or null if nothing matches. */
export function findHelpArticle(question) {
  const text = normalize(question);
  let best = null;
  let bestScore = 0;
  for (const article of HELP_ARTICLES) {
    // Multi-word keywords are stronger signals than single words.
    const score = article.keywords.reduce(
      (sum, keyword) => (text.includes(` ${keyword} `) ? sum + keyword.split(' ').length : sum),
      0
    );
    if (score > bestScore) {
      best = article;
      bestScore = score;
    }
  }
  return best;
}

export function offlineHelpAnswer(question) {
  const article = findHelpArticle(question);
  if (article) return `${article.title}: ${article.answer}`;
  const topics = HELP_ARTICLES.slice(0, 8).map((a) => a.title.toLowerCase()).join(', ');
  return `I can help with things like ${topics}. Try asking about one of those, or ask your company admin.`;
}

/** A short, safe reply based on the last message someone else sent. */
export function offlineReplySuggestion(lastMessageText = '') {
  const text = lastMessageText.toLowerCase();
  if (/\b(thanks|thank you|thx)\b/.test(text)) return "You're welcome — happy to help!";
  if (/\b(moved|reschedul|changed|delayed|push(ed)?)\b/.test(text)) return 'Thanks for the heads-up — I\'ve updated my calendar.';
  if (text.trim().endsWith('?')) return 'Good question — let me check and get back to you shortly.';
  if (/\b(booked|done|finished|ready|sent)\b/.test(text)) return 'Perfect, thanks for taking care of that!';
  return 'Sounds good — thanks for the update!';
}

// --- "Do I have any messages / pending requests / tasks?" -------------------

// Asking to do something, or how something works, is for the guide (or the AI) instead.
const ACTION_START = /^(please )?(request|book|reserve|ask|remind|add|schedule|send|create|make|set up|put|write|draft|reply|assign|move)\b/;
const HOW_TO_START = /^(how(?! many| much)|where|why|who|when|can i|could i|should i|what does|what do|what can|explain)\b/;
const INBOX_TOPICS = {
  messages: /\b(messages?|chats?|dms?|texts?)\b/,
  requests: /\b(pending|requests?|waiting|approv\w*|applications?|bookings?|decisions?|decided)\b/,
  notifications: /\b(notifications?|alerts?|bell)\b/,
  tasks: /\b(tasks?|assigned to me|overdue|due)\b/,
  polls: /\b(polls?|votes?|voted|voting|due)\b/,
  equipment: /\b(equipment|printers?|borrow\w*|check(ed)? out|return\w*|late|overdue|due)\b/,
  everything: /\b(anything new|what'?s new|whats new|catch me up|updates?|inbox)\b/,
};
// Companies have task boards; school clubs have polls and equipment.
const COMPANY_TOPICS = ['tasks'];
const SCHOOL_TOPICS = ['polls', 'equipment'];
const MORE_SHOWN = 4;

const goTo = (place) => (place ? { to: place.to, label: `Go to ${place.label}` } : null);
const andMore = (total) => (total > MORE_SHOWN ? `; and ${total - MORE_SHOWN} more` : '');

function messagesAnswer({ canChat, chatsJoined, chats, messageCount }) {
  const openChat = canChat ? { to: '/chats', label: 'Open Chat' } : null;
  if (chatsJoined === 0) {
    return { text: canChat ? "You're not in any chats yet, so there are no messages." : "Your account doesn't use chats, so there are no messages.", link: openChat };
  }
  if (messageCount === 0) return { text: "You're all caught up: there are no unread messages in your chats.", link: openChat };
  const perChat = chats.map(({ group, messages }) => {
    const last = messages[messages.length - 1];
    return `${messages.length} in ${group.name} (latest from ${last.from}: “${oneLine(last.text, 90)}”)`;
  });
  const first = chats[0].group;
  return {
    text: `You have ${plural(messageCount, 'unread message')}: ${perChat.join('; ')}.`,
    link: { to: `/chats/${first.id}`, label: `Open ${first.name}` },
  };
}

function requestsAnswer({ waitingOnMe, myPending, myDecided }) {
  const lines = [];
  if (waitingOnMe.length > 0) {
    const shown = waitingOnMe.slice(0, MORE_SHOWN).map((i) => `${i.what.toLowerCase()} from ${i.who} (${i.place.label})`);
    lines.push(`Waiting for you (${waitingOnMe.length}): ${shown.join('; ')}${andMore(waitingOnMe.length)}.`);
  }
  if (myPending.length > 0) {
    const shown = myPending.slice(0, MORE_SHOWN).map((i) => `${i.what.toLowerCase()}: ${i.detail}, waiting on ${i.waitingOn}`);
    lines.push(`Your requests still pending (${myPending.length}): ${shown.join('; ')}${andMore(myPending.length)}.`);
  }
  if (lines.length === 0) lines.push('Nothing is pending: none of your requests are waiting, and nothing is waiting for you to decide.');
  if (myDecided.length > 0) {
    lines.push(`Latest decisions: ${myDecided.slice(0, 3).map((i) => `${i.what.toLowerCase()} ${i.result}: ${i.detail}`).join('; ')}.`);
  }
  return { text: lines.join('\n'), link: goTo(waitingOnMe[0]?.place || myPending[0]?.place) };
}

function notificationsAnswer({ notifications }) {
  const link = { to: '/notifications', label: 'Open Notifications' };
  if (notifications.length === 0) return { text: 'You have no unread notifications.', link };
  const titles = notifications.slice(0, 3).map((n) => oneLine(n.title, 90));
  const more = notifications.length > 3 ? '; and more' : '';
  return { text: `You have ${plural(notifications.length, 'unread notification')}: ${titles.join('; ')}${more}.`, link };
}

function tasksAnswer({ myTasks }) {
  if (myTasks.length === 0) return { text: 'You have no unfinished tasks assigned to you.', link: { to: '/planner', label: 'Open Planner' } };
  const shown = myTasks.slice(0, MORE_SHOWN).map((t) => {
    const due = t.dueDate ? `${t.overdue ? 'overdue since' : 'due'} ${formatFriendlyDate(t.dueDate)}` : 'no due date';
    const held = t.waitingFor.length > 0 ? `, waiting for ${t.waitingFor.join(' and ')}` : '';
    return `${t.title} (${t.team}, ${due}${held})`;
  });
  return {
    text: `You have ${plural(myTasks.length, 'unfinished task')}: ${shown.join('; ')}${andMore(myTasks.length)}.`,
    link: goTo(myTasks[0].place),
  };
}

function pollsAnswer({ pollsToAnswer }) {
  if (pollsToAnswer.length === 0) return { text: 'There are no open polls waiting for your vote.', link: { to: '/teams', label: 'Open Clubs' } };
  const shown = pollsToAnswer.slice(0, MORE_SHOWN).map((p) => (
    `“${p.question}” (${p.club}${p.closesOn ? `, vote by ${formatFriendlyDate(p.closesOn)}` : ''})`
  ));
  return {
    text: `You have ${plural(pollsToAnswer.length, 'poll')} to vote in: ${shown.join('; ')}${andMore(pollsToAnswer.length)}.`,
    link: goTo(pollsToAnswer[0].place),
  };
}

function equipmentAnswer({ equipment }) {
  if (equipment.length === 0) return { text: "Your clubs haven't listed any equipment.", link: { to: '/teams', label: 'Open Clubs' } };
  const mine = equipment.filter((e) => e.isMine);
  const free = equipment.filter((e) => e.available);
  const lines = [];
  if (mine.length > 0) {
    lines.push(`You have ${mine.map((e) => `${e.name} (${e.late ? 'it was due back' : 'due back'} ${formatFriendlyDate(e.dueOn)})`).join('; ')}.`);
  }
  lines.push(free.length === 0
    ? 'Everything your clubs own is in use or out of service right now.'
    : `Free to check out: ${free.slice(0, MORE_SHOWN).map((e) => `${e.name} (${e.club})`).join('; ')}${andMore(free.length)}.`);
  return { text: lines.join('\n'), link: goTo((mine[0] || free[0] || equipment[0]).place) };
}

const INBOX_ANSWERS = { messages: messagesAnswer, requests: requestsAnswer, notifications: notificationsAnswer, tasks: tasksAnswer, polls: pollsAnswer, equipment: equipmentAnswer };

/**
 * Answers questions like "do I have any messages?" or "any pending requests?"
 * from the person's inbox (utils/inbox.js). Returns { text, link } or null
 * when the question is about something else.
 */
export function offlineInboxAnswer(question, inbox) {
  const text = String(question || '').toLowerCase().replace(/’/g, "'").trim();
  if (!inbox || !text || ACTION_START.test(text) || HOW_TO_START.test(text)) return null;
  const notHere = inbox.isSchool ? COMPANY_TOPICS : SCHOOL_TOPICS;
  let topics = Object.keys(INBOX_TOPICS).filter((topic) => !notHere.includes(topic) && INBOX_TOPICS[topic].test(text));
  if (topics.length === 0 && /\bunread\b/.test(text)) topics = ['messages', 'notifications'];
  if (topics.includes('everything')) topics = ['messages', 'requests', 'notifications'];
  if (topics.length === 0) return null;
  const answers = topics.map((topic) => INBOX_ANSWERS[topic](inbox));
  return { text: answers.map((a) => a.text).join('\n\n'), link: answers.find((a) => a.link)?.link || null };
}
