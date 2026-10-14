import React from 'react';

export default function TeamAboutTab({ team, memberCount }) {
  return (
    <div className="card">
      <h2 style={{ fontSize: '1.1em' }}>About {team.name}</h2>
      <p>{team.description}</p>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9em' }}>{memberCount} member{memberCount === 1 ? '' : 's'}</p>
    </div>
  );
}
