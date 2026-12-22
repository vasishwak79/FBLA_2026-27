// Small helpers for talking about people in notifications, emails, and page text.

/** A person's name from the app's data, or "Someone" if they're no longer there. */
export const nameOf = (state, userId) => state.users.find((u) => u.id === userId)?.name || 'Someone';

/** "Daniel Kim" -> "Daniel". */
export const firstName = (fullName = '') => fullName.split(' ')[0];

/** "a manager", "an employee". */
export const withArticle = (word) => `${/^[aeiou]/i.test(word) ? 'an' : 'a'} ${word}`;
