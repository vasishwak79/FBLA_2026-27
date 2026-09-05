import React from 'react';

export default function ClubAboutTab({ club, memberCount }) {
  return (
    <div className="card">
      <h2 style={{ fontSize: '1.1em' }}>About {club.name}</h2>
      <p>{club.description}</p>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9em' }}>{memberCount} member{memberCount === 1 ? '' : 's'}</p>
    </div>
  );
}
