// The assistant's backup brain: used when the AI service is not set up, is
// over its free limit, or there is no internet. It matches questions to the
// help guide by keyword and suggests simple chat replies from templates.

import { HELP_ARTICLES } from '../data/helpGuide.js';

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
