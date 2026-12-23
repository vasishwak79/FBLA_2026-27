// Which chat messages someone hasn't seen yet.
//
// state.chatReads keeps, for each person, the time of the newest message
// they've seen in each chat: { [userId]: { [groupId]: ISO time } }. Opening
// a chat moves that mark to its newest message (pages/ChatsPage.jsx).
// Anything newer from someone else is unread; your own messages never are.
// The Chat link's badge, the chat list, and the assistant all count from here.

const timeOf = (iso) => Date.parse(iso || '') || 0;

/** When this person last caught up on a chat, or null if they never opened it. */
export function lastReadAt(state, userId, groupId) {
  return state.chatReads?.[userId]?.[groupId] || null;
}

/** Messages in one chat this person hasn't seen yet, oldest first. */
export function unreadMessages(state, userId, groupId) {
  const since = timeOf(lastReadAt(state, userId, groupId));
  return state.chatMessages
    .filter((m) => m.groupId === groupId && m.senderId !== userId && timeOf(m.createdAt) > since)
    .sort((a, b) => timeOf(a.createdAt) - timeOf(b.createdAt));
}

/** The newest message in a chat (what "caught up" means), or null for an empty chat. */
export function newestMessage(state, groupId) {
  return state.chatMessages
    .filter((m) => m.groupId === groupId)
    .reduce((newest, m) => (!newest || timeOf(m.createdAt) > timeOf(newest.createdAt) ? m : newest), null);
}

/** The person's chats that have unread messages, as [{ group, messages }], most recent first. */
export function unreadChats(state, user) {
  return state.chatGroups
    .filter((g) => g.companyId === user.companyId && g.memberIds.includes(user.id))
    .map((group) => ({ group, messages: unreadMessages(state, user.id, group.id) }))
    .filter((entry) => entry.messages.length > 0)
    .sort((a, b) => timeOf(b.messages[b.messages.length - 1].createdAt) - timeOf(a.messages[a.messages.length - 1].createdAt));
}

/** Unread messages across all of the person's chats. */
export function unreadMessageCount(state, user) {
  return unreadChats(state, user).reduce((sum, entry) => sum + entry.messages.length, 0);
}
