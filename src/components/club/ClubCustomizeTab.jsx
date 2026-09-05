import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import ClubCustomizeForm from '../../forms/ClubCustomizeForm.jsx';

export default function ClubCustomizeTab({ club }) {
  const { dispatch, pushToast } = useApp();

  const handleSubmit = ({ profile, theme }) => {
    dispatch({ type: 'UPDATE_CLUB_PROFILE', clubId: club.id, patch: profile });
    dispatch({ type: 'UPDATE_CLUB_THEME', clubId: club.id, theme });
    pushToast('Club page updated.');
  };

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h2 style={{ fontSize: '1.1em' }}>Customize your club's page</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9em' }}>
        Make {club.name}'s page feel like your own — pick colors, an icon, and update your description.
        Changes are visible to everyone right away.
      </p>
      <ClubCustomizeForm club={club} onSubmit={handleSubmit} />
    </div>
  );
}
