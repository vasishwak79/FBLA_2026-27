import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Badge, { clubRoleTone } from '../common/Badge.jsx';
import { clubRoleLabel } from '../../utils/permissions.js';
import { getClubIcon } from '../../utils/clubIcons.js';

export default function ClubHeader({ club, membership, advisorName, onJoin, hasPendingApplication }) {
  const ClubIcon = getClubIcon(club.theme?.icon);
  return (
    <div>
      <Link to="/clubs" className="back-link">
        <ArrowLeft size={14} aria-hidden="true" /> All clubs
      </Link>
      <div
        className="club-banner"
        style={{ background: club.theme?.accent }}
      >
        <div className="club-banner-icon" aria-hidden="true">
          <ClubIcon size={26} style={{ color: club.theme?.accent }} />
        </div>
        <div className="club-banner-text">
          <h1>{club.name}</h1>
          <p className="club-banner-tagline">{club.tagline}</p>
          {advisorName && <p className="club-banner-advisor">Advisor: {advisorName}</p>}
        </div>
        <div className="club-banner-action">
          {membership ? (
            <Badge tone={clubRoleTone(membership.role)}>{clubRoleLabel(membership.role)}</Badge>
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
