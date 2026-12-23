import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Users, DoorOpen } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import Avatar from '../common/Avatar.jsx';
import { useTerms } from '../../hooks/useTerms.js';
import { useVisibleTeams } from '../../hooks/useVisibleTeams.js';

const MAX_RESULTS = 8;

/** Header search across people, teams, and rooms — always scoped to the user's own company, and to clubs they can see. */
export default function GlobalSearch() {
  const { state, currentUser } = useApp();
  const terms = useTerms();
  const visibleTeams = useVisibleTeams();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const companyId = currentUser.companyId;
    const matches = (text) => (text || '').toLowerCase().includes(q);

    const people = state.users
      .filter((u) => u.companyId === companyId && u.status === 'approved' && (matches(u.name) || matches(u.title)))
      .map((u) => ({ key: u.id, kind: 'Person', label: u.name, detail: u.title, to: '/directory', person: true }));
    const teams = visibleTeams
      .filter((t) => matches(t.name) || matches(t.tagline))
      .map((t) => ({ key: t.id, kind: terms.Group, label: t.name, detail: t.tagline, to: `/teams/${t.id}`, Icon: Users }));
    const rooms = state.rooms
      .filter((r) => r.companyId === companyId && (matches(r.name) || matches(r.features)))
      .map((r) => ({ key: r.id, kind: 'Room', label: r.name, detail: r.building, to: '/rooms', Icon: DoorOpen }));

    return [...teams, ...people, ...rooms].slice(0, MAX_RESULTS);
  }, [query, state.users, visibleTeams, state.rooms, currentUser.companyId, terms]);

  const go = (to) => {
    setQuery('');
    setOpen(false);
    navigate(to);
  };

  return (
    <div
      className="global-search"
      role="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
      }}
    >
      <Search size={15} aria-hidden="true" />
      <input
        type="search"
        aria-label={`Search people, ${terms.groups}, and rooms`}
        placeholder={`Search people, ${terms.groups}, and rooms`}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
      />
      {open && query.trim() && (
        <ul className="search-results">
          {results.length === 0 && <li className="search-empty">No matches for “{query.trim()}”.</li>}
          {results.map((r) => (
            <li key={r.key}>
              <button type="button" className="search-result" onClick={() => go(r.to)}>
                {r.person ? <Avatar name={r.label} size="small" /> : <r.Icon size={16} aria-hidden="true" />}
                <span>
                  <strong>{r.label}</strong>
                  {r.detail && <span style={{ color: 'var(--text-muted)' }}> · {r.detail}</span>}
                </span>
                <span className="search-result-kind">{r.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
