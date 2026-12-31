import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, X, Send, RotateCcw, CornerDownLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useAssistantContext, buildChatTranscript, INSERT_DRAFT_EVENT } from '../../hooks/useAssistant.js';
import { askForHelp, draftChatReply } from '../../utils/assistantClient.js';
import {
  actionContext, allowedActions, workspaceFacts, prepareAction, performAction, describePrepared,
} from '../../utils/assistantActions.js';
import { nextId } from '../../utils/id.js';
import { getInbox } from '../../utils/inbox.js';
import ActionCard from './ActionCard.jsx';
import { useTerms } from '../../hooks/useTerms.js';
import { firstName } from '../../utils/people.js';

// Example requests, shown before the first message; only ones this person can actually use.
const SUGGESTIONS = {
  organization: [
    { action: null, text: 'What tasks do I have this week?' },
    { action: 'request_room', text: 'Book a room for my team tomorrow at 2 PM' },
    { action: 'request_time_off', text: 'Request next Friday off' },
    { action: 'add_planner_item', text: 'Remind me to send the weekly report on Monday' },
    { action: 'ask_question', text: 'Ask my manager if I can work from home on Friday' },
    { action: null, text: 'Who approves my requests?' },
  ],
  school: [
    { action: null, text: 'What equipment can I borrow?' },
    { action: 'request_room', text: 'Book a room for my club tomorrow at 3:30 PM' },
    { action: 'add_planner_item', text: 'Remind me to study for my chemistry test on Monday' },
    { action: 'ask_question', text: 'Ask my advisor if we can hold a bake sale' },
    { action: null, text: 'How do I join a club?' },
  ],
};

// Questions about what's waiting for you, offered before the rest (`needsCompany` ones aren't for the platform owner).
const INBOX_SUGGESTIONS = [
  { needsCompany: true, text: 'Do I have any new messages?' },
  { needsCompany: false, text: 'Do I have any pending requests?' },
];

// "write a reply", "respond to them", "answer this chat"...
const REPLY_INTENT = /\b(reply|respond|response|write back|answer (this|them|the chat))\b/i;

function greeting(name, canAct, isSchool) {
  return {
    id: 'greeting',
    role: 'assistant',
    text: canAct
      ? `Hi ${firstName(name)}! Ask me how anything in Commons works, whether you have new messages, pending requests, or ${isSchool ? 'polls to vote in' : 'tasks'}, or ask me to do things like booking a room, ${isSchool ? 'asking your advisor a question' : 'requesting time off'}, or adding to your planner. I'll fill it in and show you the details to confirm first.`
      : `Hi ${firstName(name)}! I can explain how anything in Commons works and tell you what's waiting for you. Open a chat and I can also draft a reply for you.`,
  };
}

/**
 * The floating assistant: a button in the bottom-right corner of every
 * signed-in page that opens a small chat panel. It answers how-to questions,
 * drafts chat replies (never sends them), and fills in requests (rooms, time
 * off, planner items, and more) as cards that only take effect when the
 * person presses Confirm.
 */
export default function AssistantWidget() {
  const { state, dispatch, currentUser, usersById, pushToast } = useApp();
  const context = useAssistantContext();
  const terms = useTerms();
  const { pathname } = useLocation();
  const actionCtx = useMemo(() => actionContext(state, currentUser), [state, currentUser]);
  const tools = useMemo(() => allowedActions(actionCtx), [actionCtx]);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => [greeting(currentUser.name, tools.length > 0, terms.kind === 'school')]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const launcherRef = useRef(null);

  // Is the user looking at a chat they belong to? Then reply drafting is available.
  const chatMatch = pathname.match(/^\/chats\/([^/]+)/);
  const activeChat = chatMatch
    ? state.chatGroups.find((g) => g.id === chatMatch[1] && g.memberIds.includes(currentUser.id))
    : null;

  const suggestions = [
    ...INBOX_SUGGESTIONS.filter((s) => !s.needsCompany || currentUser.companyId),
    ...SUGGESTIONS[terms.kind].filter((s) => !s.action || tools.includes(s.action)),
  ].slice(0, 4);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, busy]);

  const close = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  const addMessage = (message) => setMessages((prev) => [...prev, { id: nextId('am'), ...message }]);
  const updateMessage = (id, patch) => setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  const runDraft = async (instructions) => {
    const transcript = buildChatTranscript(state, usersById, activeChat.id);
    const result = await draftChatReply({ transcript, replierName: currentUser.name, instructions, context });
    addMessage({
      role: 'assistant',
      kind: 'draft',
      groupId: activeChat.id,
      text: result.text,
      source: result.source,
      note: result.note,
    });
  };

  const send = async (text) => {
    const question = text.trim();
    if (!question || busy) return;
    setInput('');
    const userMessage = { role: 'user', text: question };
    addMessage(userMessage);
    setBusy(true);

    if (activeChat && REPLY_INTENT.test(question)) {
      await runDraft(question);
    } else {
      // The AI sees the conversation, including a summary of any cards it
      // filled in, but not chat drafts or the canned greeting.
      const history = [...messages, userMessage]
        .filter((m) => m.id !== 'greeting' && m.kind !== 'draft')
        .map(({ role, text: t }) => ({ role, text: t }));
      // What's waiting for this person right now: sent as facts, and used to answer if the AI can't.
      const inbox = getInbox(state, currentUser);
      const result = await askForHelp({ messages: history, context, tools, workspace: workspaceFacts(actionCtx, inbox), inbox });
      const prepared = result.action ? prepareAction(result.action.name, result.action.args, actionCtx) : null;
      if (prepared) {
        addMessage({
          role: 'assistant',
          kind: 'action',
          intro: result.text,
          text: describePrepared(prepared),
          action: prepared,
          status: 'pending',
        });
      } else {
        addMessage({
          role: 'assistant',
          text: result.text || "I couldn't fill that in. Try saying it another way, or use the form in the app.",
          source: result.source,
          note: result.note,
          link: result.link,
        });
      }
    }
    setBusy(false);
  };

  const confirmAction = (message) => {
    // Check again against the latest data: something may have changed since the card appeared.
    const fresh = prepareAction(message.action.name, message.action.args, actionCtx);
    if (!fresh || fresh.errors.length > 0) {
      updateMessage(message.id, { action: fresh || { ...message.action, errors: ["This can't be done anymore."] } });
      return;
    }
    const { message: toast, link } = performAction(fresh, actionCtx, dispatch);
    pushToast(toast);
    updateMessage(message.id, {
      action: fresh,
      status: 'done',
      resultLink: link,
      text: `${describePrepared(fresh)} The user confirmed it and it was sent.`,
    });
  };

  const cancelAction = (message) => {
    updateMessage(message.id, { status: 'cancelled', text: `${describePrepared(message.action)} The user cancelled it.` });
  };

  const draftForCurrentChat = async () => {
    if (busy) return;
    addMessage({ role: 'user', text: `Draft a reply for "${activeChat.name}".` });
    setBusy(true);
    await runDraft('');
    setBusy(false);
  };

  const insertDraft = (message) => {
    window.dispatchEvent(new CustomEvent(INSERT_DRAFT_EVENT, { detail: { groupId: message.groupId, text: message.text } }));
    close();
  };

  return (
    <>
      {open && (
        <section
          className="assistant-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="assistant-title"
          onKeyDown={(e) => {
            if (e.key === 'Escape') close();
          }}
        >
          <header className="assistant-header">
            <span className="assistant-mark" aria-hidden="true"><Sparkles size={16} /></span>
            <div style={{ flex: 1 }}>
              <h2 id="assistant-title">Assistant</h2>
              <p>Answers can be wrong — check before acting on them.</p>
            </div>
            <button
              type="button"
              className="ghost icon-btn"
              aria-label="Start a new conversation"
              title="Start over"
              onClick={() => setMessages([greeting(currentUser.name, tools.length > 0, terms.kind === 'school')])}
            >
              <RotateCcw size={15} aria-hidden="true" />
            </button>
            <button type="button" className="ghost icon-btn" aria-label="Close assistant" onClick={close}>
              <X size={16} aria-hidden="true" />
            </button>
          </header>

          <div className="assistant-messages" ref={listRef} aria-live="polite">
            {messages.map((m) => (
              <div key={m.id} className={`assistant-message is-${m.role}${m.kind === 'action' ? ' is-action' : ''}`}>
                {m.kind === 'draft' && <span className="assistant-label">Suggested reply</span>}
                {m.kind === 'action' ? (
                  <>
                    {m.intro && <div className="assistant-bubble">{m.intro}</div>}
                    <ActionCard
                      message={m}
                      onConfirm={() => confirmAction(m)}
                      onCancel={() => cancelAction(m)}
                      onFollowLink={close}
                    />
                  </>
                ) : (
                  <div className="assistant-bubble">{m.text}</div>
                )}
                {m.note && <p className="assistant-note">{m.note}</p>}
                {m.link && (
                  <Link to={m.link.to} className="assistant-go" onClick={close}>
                    {m.link.label} <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                )}
                {m.kind === 'draft' && activeChat?.id === m.groupId && (
                  <button type="button" className="ghost small" onClick={() => insertDraft(m)}>
                    <CornerDownLeft size={14} aria-hidden="true" /> Put in message box
                  </button>
                )}
              </div>
            ))}
            {busy && (
              <div className="assistant-message is-assistant">
                <div className="assistant-bubble assistant-typing" aria-label="The assistant is thinking">
                  <span /><span /><span />
                </div>
              </div>
            )}
          </div>

          <div className="assistant-suggestions">
            {activeChat && (
              <button type="button" className="assistant-chip" onClick={draftForCurrentChat} disabled={busy}>
                Draft a reply to “{activeChat.name}”
              </button>
            )}
            {!activeChat && messages.length === 1 && suggestions.map((s) => (
              <button key={s.text} type="button" className="assistant-chip" onClick={() => send(s.text)} disabled={busy}>{s.text}</button>
            ))}
          </div>

          <form
            className="assistant-composer"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              ref={inputRef}
              type="text"
              aria-label="Ask the assistant"
              placeholder={activeChat ? 'Ask a question, or "write a reply saying…"' : 'Ask a question, or "book a room…"'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
            />
            <button type="submit" className="primary icon-btn" aria-label="Send to assistant" disabled={busy || !input.trim()}>
              <Send size={15} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      <button
        ref={launcherRef}
        type="button"
        className={`assistant-launcher${open ? ' is-open' : ''}`}
        aria-label={open ? 'Close assistant' : 'Open assistant'}
        aria-expanded={open}
        title="Assistant"
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? <X size={22} aria-hidden="true" /> : <Sparkles size={22} aria-hidden="true" />}
      </button>
    </>
  );
}
