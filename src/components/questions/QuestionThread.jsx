import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { formatDateTime } from '../../utils/date.js';
import Avatar from '../common/Avatar.jsx';

// What each kind of thread entry says after the person's name.
const VERBS = {
  asked: (entry, nameOf) => `asked ${nameOf(entry.to)}`,
  referred: (entry, nameOf) => `referred it up to ${nameOf(entry.to)}`,
  answer: () => 'answered',
  followup: () => 'followed up',
  resolved: () => 'marked it resolved',
};

/** Everything that has happened to a question, oldest first, as a timeline. */
export default function QuestionThread({ question }) {
  const { usersById } = useApp();
  const nameOf = (userId) => usersById[userId]?.name || 'someone';

  return (
    <ol className="question-thread">
      {question.thread.map((entry) => (
        <li key={entry.id} className={`thread-entry kind-${entry.kind}`}>
          <Avatar name={nameOf(entry.by)} />
          <div className="thread-entry-main">
            <p className="thread-entry-head">
              <strong>{nameOf(entry.by)}</strong> {VERBS[entry.kind]?.(entry, nameOf)}
              <time dateTime={entry.at}>{formatDateTime(entry.at)}</time>
            </p>
            {entry.text && (
              <p className={`thread-entry-text${entry.kind === 'referred' ? ' is-note' : ''}`}>
                {entry.kind === 'referred' && <strong>Note: </strong>}
                {entry.text}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
