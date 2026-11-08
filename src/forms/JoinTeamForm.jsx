import React, { useState } from 'react';

/**
 * Joining a team or club. Code correctness is checked here so we can show an
 * inline error without a round-trip through the store.
 *
 *  - Organizations: enter the code a manager or lead shared, or apply and
 *    wait for the manager to approve.
 *  - Schools: a club's code is required. If the club also asks for an
 *    application (team.requireApplication), the right code leads to a short
 *    application that the advisor approves.
 */
export default function JoinTeamForm({ team, isSchool, hasPendingApplication, onJoinWithCode, onApply, onCancel }) {
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [message, setMessage] = useState('');
  const [step, setStep] = useState('code');
  const leader = isSchool ? 'advisor' : 'manager';

  const handleCodeSubmit = (e) => {
    e.preventDefault();
    if (code.trim().toUpperCase() !== (team.joinCode || '').toUpperCase()) {
      setCodeError(isSchool
        ? "That code doesn't match. Check with the club's advisor or an officer."
        : "That code doesn't match — check with the team's manager or a lead.");
      return;
    }
    setCodeError('');
    if (isSchool && team.requireApplication) setStep('apply');
    else onJoinWithCode(code);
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
        <p>Your application to join {team.name} is waiting on the {leader}'s approval.</p>
        {closeButton}
      </div>
    );
  }

  const applicationForm = (intro, label) => (
    <form onSubmit={handleApplySubmit}>
      {intro}
      <div className="field">
        <label htmlFor="join-message">{label}</label>
        <textarea
          id="join-message"
          placeholder="Why do you want to join? (optional)"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <button type="submit" className={isSchool ? 'primary' : 'ghost'}>Send application</button>
    </form>
  );

  // Schools, step 2: the code was right and this club asks for an application.
  if (step === 'apply') {
    return (
      <div>
        {applicationForm(
          <p className="join-step-note">
            That code works. {team.name} also asks new members to apply, and the {leader} approves each application.
          </p>,
          'Your application'
        )}
        {closeButton}
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={handleCodeSubmit}>
        <div className="field">
          <label htmlFor="join-code">{isSchool ? 'Club join code' : 'Have a join code?'}</label>
          <input
            id="join-code"
            type="text"
            placeholder={isSchool ? 'e.g. FBLA-LHS' : 'e.g. ACME-ENG'}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="code-input"
          />
          {isSchool && (
            <p className="field-hint">
              Ask the club's advisor or an officer for the code.
              {team.requireApplication ? ' This club also asks you to apply after entering it.' : ''}
            </p>
          )}
        </div>
        {codeError && <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.9em' }}>{codeError}</p>}
        <button type="submit" className="primary" disabled={!code.trim()}>
          {isSchool && team.requireApplication ? 'Continue' : 'Join with code'}
        </button>
      </form>

      {/* Organizations can also apply without a code. */}
      {!isSchool && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6em', margin: '1.25em 0' }}>
            <hr style={{ flex: 1, border: 0, borderTop: '1px solid var(--border)' }} />
            <span style={{ fontSize: '0.8em', color: 'var(--text-faint)' }}>or</span>
            <hr style={{ flex: 1, border: 0, borderTop: '1px solid var(--border)' }} />
          </div>
          {applicationForm(null, 'Apply to join (manager approval required)')}
        </>
      )}

      {closeButton}
    </div>
  );
}
