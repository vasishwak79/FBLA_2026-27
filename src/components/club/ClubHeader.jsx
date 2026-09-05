import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Badge, { clubRoleTone } from '../common/Badge.jsx';
import { clubRoleLabel } from '../../utils/permissions.js';

export default function ClubHeader({ club, membership, advisorName, onJoin, hasPendingApplication }) {
  return (
    <div>
      <Link to="/clubs" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3em', fontSize: '0.85em', marginBottom: '0.75em', textDecoration: 'none' }}>
        <ArrowLeft size={14} aria-hidden="true" /> All clubs
      </Link>
      <div
        style={{
          background: club.theme?.banner,
          borderRadius: 'var(--radius-lg)',
          padding: '1.75em',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '1em',
          marginBottom: '1.5em',
        }}
      >
        <div>
          <span style={{ fontSize: '2em' }} aria-hidden="true">{club.theme?.emoji}</span>
          <h1 style={{ color: '#fff', margin: '0.2em 0 0' }}>{club.name}</h1>
          <p style={{ margin: '0.2em 0 0', opacity: 0.9 }}>{club.tagline}</p>
          {advisorName && <p style={{ margin: '0.3em 0 0', fontSize: '0.85em', opacity: 0.85 }}>Advisor: {advisorName}</p>}
        </div>
        {membership ? (
          <Badge tone={clubRoleTone(membership.role)}>{clubRoleLabel(membership.role)}</Badge>
        ) : hasPendingApplication ? (
          <Badge tone="warning">Application pending</Badge>
        ) : (
          <button type="button" className="primary" onClick={onJoin}>Join / apply</button>
        )}
      </div>
    </div>
  );
}
