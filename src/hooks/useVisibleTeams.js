import { useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { getVisibleTeams } from '../utils/permissions.js';

/** The teams (or clubs) the signed-in person can see. Use this, not state.teams, wherever they are shown. */
export function useVisibleTeams() {
  const { state, currentUser } = useApp();
  return useMemo(() => getVisibleTeams(state, currentUser), [state, currentUser]);
}
