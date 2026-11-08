import React, { useState } from 'react';
import ChainPath from '../components/questions/ChainPath.jsx';

/**
 * Ask a question. `routes` are the places a question can start (one per team
 * you're on, plus company-wide), each with the chain it would climb:
 * { key, teamId, label, steps, hint }.
 */
export default function AskQuestionForm({ routes, onSubmit, onCancel }) {
  const [routeKey, setRouteKey] = useState(routes[0]?.key || '');
  const [subject, setSubject] = useState('');
  const [text, setText] = useState('');
  const route = routes.find((r) => r.key === routeKey) || routes[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ teamId: route.teamId, subject: subject.trim(), text: text.trim() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="question-route">What is it about?</label>
        <select id="question-route" value={route.key} onChange={(e) => setRouteKey(e.target.value)}>
          {routes.map((r) => (
            <option key={r.key} value={r.key}>{r.label}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <p className="chain-preview-label">Where it goes</p>
        <ChainPath steps={route.steps} label="Where your question goes" />
        <p className="field-hint">{route.hint}</p>
      </div>

      <div className="field">
        <label htmlFor="question-subject">Question</label>
        <input
          id="question-subject"
          type="text"
          required
          maxLength={120}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Can I expense a training course?"
        />
      </div>
      <div className="field">
        <label htmlFor="question-text">Details</label>
        <textarea
          id="question-text"
          required
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Anything that helps them answer: dates, costs, what you've tried."
        />
      </div>

      <div className="page-actions">
        <button type="submit" className="primary">Send question</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
