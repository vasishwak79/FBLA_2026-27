import React, { useState } from 'react';

/**
 * Joining a club at a school: type its code, and the code says which club it
 * is. If that club also asks for an application, the right code leads to a
 * short one that its advisor approves.
 *
 * `findClub(code)` returns { club } or { error } (see utils/joinCodes.js).
 */
export default function JoinClubForm({ findClub, onJoin, onApply, onCancel }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [club, setClub] = useState(null); // set once the code is right and the club wants an application
  const [message, setMessage] = useState('');

  const handleCodeSubmit = (e) => {
    e.preventDefault();
    const result = findClub(code);
    if (result.error) setError(result.error);
    else if (result.club.requireApplication) setClub(result.club);
    else onJoin(result.club);
  };

  const handleApplySubmit = (e) => {
    e.preventDefault();
    onApply(club, message.trim());
  };

  const cancelButton = <button type="button" className="ghost" onClick={onCancel}>Cancel</button>;

  if (club) {
    return (
      <form onSubmit={handleApplySubmit}>
        <p className="join-step-note" id="club-application-note">
          That code works. {club.name} also asks new members to apply, and its advisor approves each application.
        </p>
        <div className="field">
          <label htmlFor="club-application">Your application</label>
          {/* The code box just disappeared, so the cursor moves here with it. */}
          <textarea
            id="club-application"
            autoFocus
            aria-describedby="club-application-note"
            placeholder="Why do you want to join? (optional)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
        <div className="page-actions">
          <button type="submit" className="primary">Send application</button>
          {cancelButton}
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleCodeSubmit}>
      <div className="field">
        <label htmlFor="club-code">Club code</label>
        <input
          id="club-code"
          type="text"
          autoComplete="off"
          data-autofocus
          placeholder="e.g. CHESS-24"
          value={code}
          onChange={(e) => { setCode(e.target.value); setError(''); }}
          className="code-input"
        />
        <p className="field-hint">Ask the club's advisor or an officer for it.</p>
      </div>
      {error && <p role="alert" className="form-error">{error}</p>}
      <div className="page-actions">
        <button type="submit" className="primary" disabled={!code.trim()}>Join club</button>
        {cancelButton}
      </div>
    </form>
  );
}
