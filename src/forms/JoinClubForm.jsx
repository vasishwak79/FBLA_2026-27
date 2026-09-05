import React, { useState } from 'react';

/**
 * Two ways to join a club: enter the code an advisor/officer shared, or apply
 * and wait for the advisor to approve. Code correctness is checked here so we
 * can show an inline error without a round-trip through the store.
 */
export default function JoinClubForm({ club, hasPendingApplication, onJoinWithCode, onApply, onCancel }) {
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [message, setMessage] = useState('');

  const handleCodeSubmit = (e) => {
    e.preventDefault();
    if (code.trim().toUpperCase() !== (club.joinCode || '').toUpperCase()) {
      setCodeError("That code doesn't match — check with your club officer or advisor.");
      return;
    }
    setCodeError('');
    onJoinWithCode(code);
  };

  const handleApplySubmit = (e) => {
    e.preventDefault();
    onApply(message.trim());
  };

  return (
    <div>
      <form onSubmit={handleCodeSubmit}>
        <div className="field">
          <label htmlFor="join-code">Have a join code?</label>
          <input
            id="join-code"
            type="text"
            placeholder="e.g. RBTX26"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            style={{ textTransform: 'uppercase' }}
          />
        </div>
        {codeError && <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.9em' }}>{codeError}</p>}
        <button type="submit" className="primary" disabled={!code.trim()}>Join with code</button>
      </form>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6em', margin: '1.25em 0' }}>
        <hr style={{ flex: 1, border: 0, borderTop: '1px solid var(--border)' }} />
        <span style={{ fontSize: '0.8em', color: 'var(--text-faint)' }}>or</span>
        <hr style={{ flex: 1, border: 0, borderTop: '1px solid var(--border)' }} />
      </div>

      {hasPendingApplication ? (
        <p className="field-hint">
          Your application to join {club.name} is waiting on the advisor's approval.
        </p>
      ) : (
        <form onSubmit={handleApplySubmit}>
          <div className="field">
            <label htmlFor="join-message">Apply to join (advisor approval required)</label>
            <textarea
              id="join-message"
              placeholder="Why do you want to join? (optional)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <button type="submit" className="ghost">Submit application</button>
        </form>
      )}

      <div className="page-actions" style={{ marginTop: '1.25em' }}>
        <button type="button" className="ghost" onClick={onCancel}>Close</button>
      </div>
    </div>
  );
}
