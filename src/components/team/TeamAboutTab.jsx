import React from 'react';
import { useTerms } from '../../hooks/useTerms.js';
import { getTeamPage } from '../../utils/teamPage.js';
import TeamPage from './page/TeamPage.jsx';

/** The team's or club's home page, as its leaders set it up on the Edit page tab. Anyone who can see the team or club can see it. */
export default function TeamAboutTab({ team, leaders, memberCount }) {
  const t = useTerms();
  return (
    <TeamPage
      page={getTeamPage(team, t)}
      tagline={team.tagline}
      accent={team.theme?.accent}
      leaders={leaders}
      memberCount={memberCount}
      terms={t}
    />
  );
}
