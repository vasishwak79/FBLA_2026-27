import React, { useState } from 'react';

/**
 * Joining a team at a company: enter the code a manager or lead shared, or
 * apply and wait for the manager to approve. (Schools join by code alone; see
 * JoinClubForm.) Code correctness is checked here so we can show an inline
 * error without a round-trip through the store.
 */
export default function JoinTeamForm({ team, hasPendingApplication, onJoinWithCode, onApply, onCancel }) {
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [message, setMessage] = useState('');

  const handleCodeSubmit = (e) => {
    e.preventDefault();
    if (code.trim().toUpperCase() !== (team.joinCode || '').toUpperCase()) {
      setCodeError("That code doesn't match — check with the team's manager or a lead.");
      return;
    }
    setCodeError('');
    onJoinWithCode(code);
  };

  const handleApplySubmit = (e) => {
    e.preventDefault();
    onApply(message.trim());
  };

  const closeButton = (
    <div className="page-actions" style={{ marginTop: '1.25em' }}>
      <button type="button" className="ghost" onClick={onCancel}>Close</button>
    </div>
  );

  if (hasPendingApplication) {
    return (
      <div>
        <p>Your application to join {team.name} is waiting on the manager's approval.</p>
        {closeButton}
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={handleCodeSubmit}>
        <div className="field">
          <label htmlFor="join-code">Have a join code?</label>
          <input
            id="join-code"
            type="text"
            placeholder="e.g. SALES-24"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="code-input"
          />
        </div>
        {codeError && <p role="alert" className="form-error">{codeError}</p>}
        <button type="submit" className="primary" disabled={!code.trim()}>Join with code</button>
      </form>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6em', margin: '1.25em 0' }}>
        <hr style={{ flex: 1, border: 0, borderTop: '1px solid var(--border)' }} />
        <span style={{ fontSize: '0.8em', color: 'var(--text-faint)' }}>or</span>
        <hr style={{ flex: 1, border: 0, borderTop: '1px solid var(--border)' }} />
      </div>

      <form onSubmit={handleApplySubmit}>
        <div className="field">
          <label htmlFor="join-message">Apply to join (manager approval required)</label>
          <textarea
            id="join-message"
            placeholder="Why do you want to join? (optional)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
        <button type="submit" className="ghost">Send application</button>
      </form>

      {closeButton}
    </div>
  );
}
