import React from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { useTerms } from '../../hooks/useTerms.js';
import { summarizePage } from '../../utils/teamPage.js';
import TeamPageForm from '../../forms/TeamPageForm.jsx';

/** The Edit page tab: the page editor, for the team's manager/advisor and leads/officers. */
export default function TeamCustomizeTab({ team, leaders, memberCount }) {
  const { dispatch, pushToast } = useApp();
  const t = useTerms();

  const handleSave = ({ name, tagline, accent, icon, page }) => {
    dispatch({
      type: 'UPDATE_TEAM_PROFILE',
      teamId: team.id,
      // The description is kept as a short summary, for lists, search, and the assistant.
      patch: { name, tagline, page, description: summarizePage(page, team.description) },
    });
    dispatch({ type: 'UPDATE_TEAM_THEME', teamId: team.id, theme: { accent, icon } });
    pushToast(`${name}'s page is saved.`);
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '1em' }}>
        <div>
          <h2 style={{ fontSize: '1.1em', margin: 0 }}>Edit the {t.group} page</h2>
          <p className="subtitle">
            Pick a template, then add the sections you want. Everyone sees the page on the Home tab once you save.
          </p>
        </div>
      </div>
      <TeamPageForm team={team} terms={t} leaders={leaders} memberCount={memberCount} onSave={handleSave} />
    </div>
  );
}
