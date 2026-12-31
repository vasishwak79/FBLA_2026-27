import React, { useEffect, useRef, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { formatFriendlyDate } from '../../utils/date.js';
import { countVotes, describePollResult, isPollClosed, pollResults } from '../../utils/polls.js';
import Badge from '../common/Badge.jsx';

/**
 * One poll. It shows the choices until you vote, then the results, so nobody's
 * vote is swayed by the count. Only totals are shown, never who chose what.
 */
export default function PollCard({ poll, currentUserId, authorName, canManage, onVote, onClose, onDelete }) {
  const myVote = poll.votes[currentUserId] || '';
  const [choice, setChoice] = useState(myVote);
  const [changing, setChanging] = useState(false);
  const cardRef = useRef(null);
  const moveFocus = useRef(false);

  const closed = isPollClosed(poll);
  const voting = !closed && (!myVote || changing);
  const total = countVotes(poll);

  // Voting swaps the choices for the results (and back), which would drop
  // keyboard focus; this moves it to whichever of them is showing now.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    cardRef.current?.querySelector(voting ? 'input:checked' : '.poll-results')?.focus();
  }, [voting]);

  const handleSubmit = (e) => {
    e.preventDefault();
    moveFocus.current = true;
    onVote(choice);
    setChanging(false);
  };

  return (
    <li className="card poll-card" ref={cardRef}>
      <div className="poll-heading">
        <h3 id={`question-${poll.id}`}>{poll.question}</h3>
        <Badge tone={closed ? 'neutral' : 'success'}>{closed ? 'Closed' : 'Open'}</Badge>
      </div>
      <p className="meta-line">
        Asked by {authorName} · {total} {total === 1 ? 'vote' : 'votes'}
        {!closed && poll.closesOn && ` · vote by ${formatFriendlyDate(poll.closesOn)}`}
      </p>

      {voting ? (
        <form onSubmit={handleSubmit}>
          <div className="poll-options" role="radiogroup" aria-labelledby={`question-${poll.id}`}>
            {poll.options.map((option) => (
              <label key={option.id} className="poll-option">
                <input
                  type="radio"
                  name={`vote-${poll.id}`}
                  required
                  value={option.id}
                  checked={choice === option.id}
                  onChange={() => setChoice(option.id)}
                />
                {' '}{option.text}
              </label>
            ))}
          </div>
          <div className="page-actions">
            <button type="submit" className="primary small">{changing ? 'Save my vote' : 'Vote'}</button>
            {changing && <button type="button" className="ghost small" onClick={() => { setChoice(myVote); setChanging(false); }}>Cancel</button>}
          </div>
        </form>
      ) : (
        <>
          <ul className="poll-results" tabIndex={-1} aria-label={`Results: ${poll.question}`}>
            {pollResults(poll).map((option) => (
              <li key={option.id} className={option.isLeading ? 'is-leading' : undefined}>
                <span className="poll-result-text">
                  <span>
                    {option.text}
                    {option.id === myVote && <span className="poll-my-vote"> <Check size={14} aria-hidden="true" /> Your vote</span>}
                  </span>{' '}
                  <span>{option.votes} ({option.percent}%)</span>
                </span>
                <progress max={100} value={option.percent} aria-hidden="true" />
              </li>
            ))}
          </ul>
          {closed && <p className="poll-outcome">{describePollResult(poll)}</p>}
        </>
      )}

      {((!closed && myVote && !changing) || canManage) && (
        <div className="page-actions poll-actions">
          {!closed && myVote && !changing && (
            <button type="button" className="ghost small" onClick={() => { moveFocus.current = true; setChanging(true); }}>Change my vote</button>
          )}
          {canManage && !closed && <button type="button" className="ghost small" onClick={onClose}>Close poll</button>}
          {canManage && (
            <button type="button" className="danger icon-btn small" aria-label={`Delete the poll “${poll.question}”`} onClick={onDelete}>
              <Trash2 size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </li>
  );
}
