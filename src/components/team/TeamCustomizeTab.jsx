import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import TeamCustomizeForm from '../../forms/TeamCustomizeForm.jsx';

export default function TeamCustomizeTab({ team }) {
  const { dispatch, pushToast } = useApp();

  const handleSubmit = ({ profile, theme }) => {
    dispatch({ type: 'UPDATE_TEAM_PROFILE', teamId: team.id, patch: profile });
    dispatch({ type: 'UPDATE_TEAM_THEME', teamId: team.id, theme });
    pushToast('Team page updated.');
  };

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h2 style={{ fontSize: '1.1em' }}>Customize your team's page</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9em' }}>
        Make {team.name}'s page feel like your own — pick a color, an icon, and update your description.
        Changes are visible to everyone right away.
      </p>
      <TeamCustomizeForm team={team} onSubmit={handleSubmit} />
    </div>
  );
}
