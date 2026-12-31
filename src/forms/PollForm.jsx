import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { todayISO } from '../utils/date.js';
import { MAX_POLL_OPTIONS, MIN_POLL_OPTIONS } from '../utils/polls.js';

/** Ask the club a question with two to six choices and, optionally, a last day to vote. */
export default function PollForm({ onSubmit, onCancel }) {
  const [question, setQuestion] = useState('');
  const [choices, setChoices] = useState(['', '']);
  const [closesOn, setClosesOn] = useState('');
  const [error, setError] = useState('');

  const changeChoice = (index, text) => {
    setChoices((prev) => prev.map((c, i) => (i === index ? text : c)));
    setError('');
  };
  const removeChoice = (index) => setChoices((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = (e) => {
    e.preventDefault();
    const filled = choices.map((c) => c.trim()).filter(Boolean);
    if (!question.trim()) {
      setError('Write the question first.');
    } else if (filled.length < MIN_POLL_OPTIONS) {
      setError(`Give people at least ${MIN_POLL_OPTIONS} choices.`);
    } else if (new Set(filled.map((c) => c.toLowerCase())).size !== filled.length) {
      setError('Two of the choices are the same.');
    } else {
      onSubmit({ question: question.trim(), choices: filled, closesOn });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="poll-question">Question</label>
        <input id="poll-question" type="text" required maxLength={120} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. Which day should we meet?" />
      </div>

      <fieldset>
        <legend>Choices</legend>
        {choices.map((choice, index) => (
          <div className="poll-choice-field" key={index}>
            <input
              id={`poll-choice-${index + 1}`}
              type="text"
              aria-label={`Choice ${index + 1}`}
              placeholder={`Choice ${index + 1}`}
              maxLength={80}
              value={choice}
              onChange={(e) => changeChoice(index, e.target.value)}
            />
            {choices.length > MIN_POLL_OPTIONS && (
              <button type="button" className="ghost icon-btn small" aria-label={`Remove choice ${index + 1}`} onClick={() => removeChoice(index)}>
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        ))}
        {choices.length < MAX_POLL_OPTIONS && (
          <button type="button" className="ghost small" onClick={() => setChoices((prev) => [...prev, ''])}>
            <Plus size={15} aria-hidden="true" /> Add a choice
          </button>
        )}
      </fieldset>

      <div className="field">
        <label htmlFor="poll-closes">Last day to vote (optional)</label>
        <input id="poll-closes" type="date" min={todayISO()} value={closesOn} onChange={(e) => setClosesOn(e.target.value)} />
      </div>

      {error && <p role="alert" className="form-error">{error}</p>}

      <div className="page-actions">
        <button type="submit" className="primary">Post poll</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
