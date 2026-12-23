import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { canBrowseTeams, getUserMemberships, teamRoleLabel } from '../utils/permissions.js';
import { useTerms } from '../hooks/useTerms.js';
import { useVisibleTeams } from '../hooks/useVisibleTeams.js';
import Badge, { accountRoleTone, teamRoleTone } from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Avatar from '../components/common/Avatar.jsx';

export default function CompanyDirectoryPage() {
  const { state, currentUser, companiesById } = useApp();
  const terms = useTerms();
  const visibleTeams = useVisibleTeams();
  const [query, setQuery] = useState('');

  const companyEmployees = useMemo(
    () => state.users
      .filter((u) => u.companyId === currentUser.companyId && u.status === 'approved')
      .sort((a, b) => a.name.localeCompare(b.name)),
    [state.users, currentUser.companyId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return companyEmployees;
    return companyEmployees.filter((u) => u.name.toLowerCase().includes(q) || (u.title || '').toLowerCase().includes(q));
  }, [companyEmployees, query]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{terms.Workspace} Directory</h1>
          <p className="subtitle">
            Everyone at {companiesById[currentUser.companyId]?.name}
            {canBrowseTeams(currentUser, terms) ? '.' : `, with the ${terms.groups} you have in common.`}
          </p>
        </div>
      </div>

      <div className="field" style={{ maxWidth: 320, marginBottom: '1.25em' }}>
        <label htmlFor="directory-search" className="sr-only">Search people</label>
        <div style={{ position: 'relative' }}>
          <Search size={15} aria-hidden="true" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
          <input
            id="directory-search"
            type="search"
            placeholder="Search by name or title..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: '2.1em' }}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No matches" />
      ) : (
        <div className="grid cols-3">
          {filtered.map((u) => {
            const memberships = getUserMemberships(state.memberships, u.id)
              .map((m) => ({ ...m, team: visibleTeams.find((t) => t.id === m.teamId) }))
              .filter((m) => m.team);
            return (
              <div key={u.id} className="card">
                <div className="person-row" style={{ marginBottom: '0.6em' }}>
                  <Avatar name={u.name} size="large" />
                  <div>
                    <strong>{u.name}</strong>
                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9em' }}>{u.title || '—'}</p>
                  </div>
                </div>
                <Badge tone={accountRoleTone(u.role)}>{terms.roles[u.role] || u.role}</Badge>
                {memberships.length > 0 && (
                  <ul className="stack-list" style={{ margin: '0.6em 0 0', gap: '0.25em' }}>
                    {memberships.map((m) => (
                      <li key={m.id} style={{ fontSize: '0.85em', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{m.team.name}</span>
                        <Badge tone={teamRoleTone(m.role)}>{teamRoleLabel(m.role, terms)}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
