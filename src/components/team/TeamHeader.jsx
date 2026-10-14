import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Badge, { teamRoleTone } from '../common/Badge.jsx';
import { teamRoleLabel } from '../../utils/permissions.js';
import { getTeamIcon } from '../../utils/teamIcons.js';

export default function TeamHeader({ team, membership, managerName, onJoin, hasPendingApplication }) {
  const TeamIcon = getTeamIcon(team.theme?.icon);
  return (
    <div>
      <Link to="/teams" className="back-link">
        <ArrowLeft size={14} aria-hidden="true" /> All teams
      </Link>
      <div className="team-banner">
        <div className="team-banner-icon" style={{ background: team.theme?.accent || 'var(--accent)' }} aria-hidden="true">
          <TeamIcon size={26} />
        </div>
        <div className="team-banner-text">
          <h1>{team.name}</h1>
          <p className="team-banner-tagline">{team.tagline}</p>
          {managerName && <p className="team-banner-manager">Manager: {managerName}</p>}
        </div>
        <div className="team-banner-action">
          {membership ? (
            <Badge tone={teamRoleTone(membership.role)}>{teamRoleLabel(membership.role)}</Badge>
          ) : hasPendingApplication ? (
            <Badge tone="warning">Application pending</Badge>
          ) : (
            <button type="button" className="primary" onClick={onJoin}>Join / apply</button>
          )}
        </div>
      </div>
    </div>
  );
}
