import { useApp } from '../context/AppContext.jsx';
import { termsFor } from '../utils/terms.js';

/** The signed-in person's words: clubs and advisors in a school, teams and managers in a company. */
export function useTerms() {
  const { currentUser, companiesById } = useApp();
  return termsFor(companiesById[currentUser?.companyId]);
}
