import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import { Plus, Send, UserMinus, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useAssistantContext, buildChatTranscript, INSERT_DRAFT_EVENT } from '../hooks/useAssistant.js';
import { draftChatReply } from '../utils/assistantClient.js';
import { formatRelativeTime } from '../utils/date.js';
import Modal from '../components/common/Modal.jsx';
import NewChatGroupForm from '../forms/NewChatGroupForm.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Avatar from '../components/common/Avatar.jsx';
import { useTerms } from '../hooks/useTerms.js';
import { firstName } from '../utils/people.js';
import { lastReadAt, newestMessage, unreadMessages } from '../utils/chatReads.js';

/** Handles both /chats (no group selected) and /chats/:groupId. */
export default function ChatsPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { state, dispatch, currentUser, usersById, pushToast } = useApp();
  const terms = useTerms();
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [draft, setDraft] = useState('');
  const [drafting, setDrafting] = useState(false);
  // Shown under the message box while the text there came from the assistant.
  const [draftNote, setDraftNote] = useState('');
  const composerRef = useRef(null);
  const assistantContext = useAssistantContext();

  const canCreateGroups = currentUser.role === 'manager' || currentUser.role === 'company_admin';

  const myGroups = useMemo(
    () => state.chatGroups
      .filter((g) => g.companyId === currentUser.companyId && g.memberIds.includes(currentUser.id))
      .sort((a, b) => (a.name < b.name ? -1 : 1)),
    [state.chatGroups, currentUser]
  );

  const activeGroup = myGroups.find((g) => g.id === groupId) || null;

  const groupMessages = useMemo(() => {
    if (!activeGroup) return [];
    return state.chatMessages
      .filter((m) => m.groupId === activeGroup.id)
      .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
  }, [state.chatMessages, activeGroup]);

  const companyMembers = useMemo(
    () => state.users.filter((u) => u.companyId === currentUser.companyId && u.status === 'approved' && u.id !== currentUser.id),
    [state.users, currentUser]
  );

  const lastMessageByGroup = useMemo(() => {
    const map = {};
    state.chatMessages.forEach((m) => {
      if (!map[m.groupId] || map[m.groupId].createdAt < m.createdAt) map[m.groupId] = m;
    });
    return map;
  }, [state.chatMessages]);

  // How many messages in each chat this person hasn't seen yet (utils/chatReads.js).
  const unreadByGroup = useMemo(
    () => Object.fromEntries(myGroups.map((g) => [g.id, unreadMessages(state, currentUser.id, g.id).length])),
    [state, myGroups, currentUser.id]
  );

  const handleCreateGroup = ({ name, memberIds }) => {
    dispatch({ type: 'CREATE_CHAT_GROUP', companyId: currentUser.companyId, name, createdBy: currentUser.id, memberIds });
    pushToast('Chat group created.');
    setShowNewGroup(false);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeGroup) return;
    dispatch({ type: 'SEND_CHAT_MESSAGE', groupId: activeGroup.id, senderId: currentUser.id, text: draft.trim() });
    setDraft('');
    setDraftNote('');
  };

  // The assistant only ever fills the message box — sending stays the person's choice.
  const placeDraft = (text, note) => {
    setDraft(text);
    setDraftNote(note);
    composerRef.current?.focus();
  };

  const handleDraftReply = async () => {
    if (!activeGroup || drafting) return;
    setDrafting(true);
    const result = await draftChatReply({
      transcript: buildChatTranscript(state, usersById, activeGroup.id),
      replierName: currentUser.name,
      context: assistantContext,
    });
    setDrafting(false);
    placeDraft(
      result.text,
      result.source === 'ai'
        ? 'Drafted by the assistant — read it and edit it before you send.'
        : 'Simple suggestion (AI drafting is unavailable right now) — edit it before you send.'
    );
  };

  // Drafts written in the floating assistant panel arrive here.
  const activeGroupId = activeGroup?.id;
  useEffect(() => {
    const onInsert = (event) => {
      if (event.detail?.groupId !== activeGroupId) return;
      setDraft(event.detail.text);
      setDraftNote('Drafted by the assistant — read it and edit it before you send.');
      composerRef.current?.focus();
    };
    window.addEventListener(INSERT_DRAFT_EVENT, onInsert);
    return () => window.removeEventListener(INSERT_DRAFT_EVENT, onInsert);
  }, [activeGroupId]);

  // A draft belongs to the chat it was written for.
  useEffect(() => {
    setDraft('');
    setDraftNote('');
  }, [activeGroupId]);

  // Having a chat open means you've seen everything in it, including messages
  // that arrive while it's open. Moving the mark only when it changes keeps
  // this from repeating.
  const activeUnread = activeGroupId ? unreadByGroup[activeGroupId] : 0;
  useEffect(() => {
    if (!activeGroupId || !activeUnread) return;
    const newest = newestMessage(state, activeGroupId);
    if (!newest || lastReadAt(state, currentUser.id, activeGroupId) === newest.createdAt) return;
    dispatch({ type: 'MARK_CHAT_READ', userId: currentUser.id, groupId: activeGroupId, at: newest.createdAt });
  }, [activeGroupId, activeUnread, state, currentUser.id, dispatch]);

  const handleLeaveGroup = () => {
    if (!activeGroup) return;
    if (!window.confirm(`Leave "${activeGroup.name}"?`)) return;
    dispatch({ type: 'REMOVE_CHAT_MEMBER', groupId: activeGroup.id, userId: currentUser.id });
    pushToast('Left the group.');
    navigate('/chats');
  };

  const canManageActiveGroup = activeGroup && (currentUser.id === activeGroup.createdBy || currentUser.role === 'company_admin');

  const handleRemoveMember = (userId) => {
    if (!activeGroup) return;
    dispatch({ type: 'REMOVE_CHAT_MEMBER', groupId: activeGroup.id, userId });
    pushToast('Removed from group.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Chats</h1>
          <p className="subtitle">Group conversations your manager has added you to.</p>
        </div>
        {canCreateGroups && (
          <div className="page-actions">
            <button type="button" className="primary" onClick={() => setShowNewGroup(true)}>
              <Plus size={16} aria-hidden="true" /> New group
            </button>
          </div>
        )}
      </div>

      <div className="chat-layout">
        <ul className="chat-group-list">
          {myGroups.length === 0 && (
            <EmptyState title="No chats yet" description={canCreateGroups ? 'Create a group to get started.' : `A ${terms.roles.manager.toLowerCase()} will add you to a group.`} />
          )}
          {myGroups.map((g) => {
            const last = lastMessageByGroup[g.id];
            const unread = unreadByGroup[g.id] || 0;
            return (
              <li key={g.id}>
                <NavLink
                  to={`/chats/${g.id}`}
                  className={({ isActive }) => `chat-group-link${isActive ? ' is-active' : ''}${unread > 0 ? ' has-unread' : ''}`}
                >
                  <span className="chat-group-name">
                    {g.name}
                    {unread > 0 && (
                      <span className="chat-unread">
                        <span className="sr-only">, </span>{unread}<span className="sr-only"> unread</span>
                      </span>
                    )}
                  </span>
                  <span className="chat-group-preview">
                    {last ? `${firstName(usersById[last.senderId]?.name)}: ${last.text}` : 'No messages yet'}
                  </span>
                </NavLink>
              </li>
            );
          })}
        </ul>

        {activeGroup ? (
          <div className="chat-thread">
            <div className="chat-thread-header">
              <div>
                <strong>{activeGroup.name}</strong>
                <p style={{ margin: '0.15em 0 0', fontSize: '0.8em', color: 'var(--text-muted)' }}>
                  {activeGroup.memberIds.length} member{activeGroup.memberIds.length === 1 ? '' : 's'}
                </p>
              </div>
              <button type="button" className="ghost small" onClick={handleLeaveGroup}>Leave</button>
            </div>

            {canManageActiveGroup && (
              <div style={{ padding: '0.75em 1.25em 0' }}>
                <details>
                  <summary style={{ cursor: 'pointer', fontSize: '0.82em', color: 'var(--text-muted)' }}>Manage members</summary>
                  <ul className="chat-member-list">
                    {activeGroup.memberIds.map((id) => (
                      <li key={id} className="badge tone-neutral">
                        {usersById[id]?.name || 'Unknown'}
                        {id !== currentUser.id && (
                          <button
                            type="button"
                            className="icon-btn"
                            style={{ padding: 0, background: 'transparent' }}
                            aria-label={`Remove ${usersById[id]?.name}`}
                            onClick={() => handleRemoveMember(id)}
                          >
                            <UserMinus size={12} aria-hidden="true" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
            )}

            <div className="chat-messages">
              {groupMessages.length === 0 ? (
                <EmptyState title="No messages yet" description="Say hello!" />
              ) : (
                groupMessages.map((m) => {
                  const isOwn = m.senderId === currentUser.id;
                  return (
                    <div key={m.id} className={`chat-message${isOwn ? ' is-own' : ''}`}>
                      {!isOwn && (
                        <div className="person-row" style={{ fontSize: '0.8em', fontWeight: 700, marginBottom: '0.25em', gap: '0.4em' }}>
                          <Avatar name={usersById[m.senderId]?.name} size="small" /> {usersById[m.senderId]?.name}
                        </div>
                      )}
                      <div className="chat-message-bubble">{m.text}</div>
                      <div className="chat-message-meta">{formatRelativeTime(m.createdAt)}</div>
                    </div>
                  );
                })
              )}
            </div>

            {draftNote && (
              <p className="chat-draft-note" role="status">
                <Sparkles size={13} aria-hidden="true" /> {draftNote}
              </p>
            )}
            <form className="chat-composer" onSubmit={handleSend}>
              <button
                type="button"
                className="ghost small"
                onClick={handleDraftReply}
                disabled={drafting}
                title="Have the assistant suggest a reply"
                aria-label={drafting ? 'Drafting a reply' : 'Draft reply'}
              >
                <Sparkles size={14} aria-hidden="true" />
                <span className="chat-draft-label">{drafting ? 'Drafting…' : 'Draft reply'}</span>
              </button>
              <input
                ref={composerRef}
                type="text"
                aria-label="Message"
                placeholder="Write a message..."
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (!e.target.value) setDraftNote('');
                }}
              />
              <button type="submit" className="primary icon-btn" aria-label="Send message" disabled={!draft.trim()}>
                <Send size={16} aria-hidden="true" />
              </button>
            </form>
          </div>
        ) : (
          myGroups.length > 0 && (
            <EmptyState title="Select a chat" description="Pick a group from the list to see the conversation." />
          )
        )}
      </div>

      {showNewGroup && (
        <Modal title="New chat group" onClose={() => setShowNewGroup(false)}>
          <NewChatGroupForm companyMembers={companyMembers} onSubmit={handleCreateGroup} onCancel={() => setShowNewGroup(false)} />
        </Modal>
      )}
    </div>
  );
}
