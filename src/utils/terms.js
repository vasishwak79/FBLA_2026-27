// Commons serves two kinds of workspace, and each has its own words:
//   - an organization (a company): teams, managers, employees;
//   - a school: clubs, advisors (teachers), students.
// The data model is the same for both (a "team" record is a club in a
// school), so screens ask for the right words here instead of hard-coding
// them. See hooks/useTerms.js for the signed-in person's terms.

export const APP_NAME = 'Commons';

const ORGANIZATION = {
  kind: 'organization',
  workspace: 'company',
  Workspace: 'Company',
  workspaceKind: 'organization',
  group: 'team',
  Group: 'Team',
  groups: 'teams',
  Groups: 'Teams',
  person: 'employee',
  people: 'employees',
  leader: 'manager',
  Leader: 'Manager',
  lead: 'team lead',
  admin: 'company admin',
  Admin: 'Company admin',
  // Account roles and team roles, as shown on screen.
  roles: { employee: 'Employee', manager: 'Manager', company_admin: 'Company admin', super_admin: 'Platform owner' },
  teamRoles: { member: 'Member', lead: 'Team Lead', manager: 'Manager' },
  titleLabel: 'Job title',
  titleExample: 'e.g. Firmware Engineer',
};

const SCHOOL = {
  kind: 'school',
  workspace: 'school',
  Workspace: 'School',
  workspaceKind: 'school',
  group: 'club',
  Group: 'Club',
  groups: 'clubs',
  Groups: 'Clubs',
  person: 'student',
  people: 'students',
  leader: 'advisor',
  Leader: 'Advisor',
  lead: 'officer',
  admin: 'school admin',
  Admin: 'School admin',
  roles: { employee: 'Student', manager: 'Teacher', company_admin: 'School admin', super_admin: 'Platform owner' },
  teamRoles: { member: 'Member', lead: 'Officer', manager: 'Advisor' },
  titleLabel: 'Grade or title',
  titleExample: 'e.g. Grade 11, or Physics teacher',
};

export const WORKSPACE_TYPES = [
  { key: 'school', label: 'School', hint: 'Clubs with advisors and officers. Students join with a school code.' },
  { key: 'organization', label: 'Organization', hint: 'Teams with managers. People ask to join and the admin approves them.' },
];

export function isSchool(company) {
  return company?.type === 'school';
}

/** The words for a company record (organizations are the default). */
export function termsFor(company) {
  return isSchool(company) ? SCHOOL : ORGANIZATION;
}

/** The words for whichever workspace a team belongs to. */
export function termsForTeam(state, teamId) {
  const team = state.teams.find((t) => t.id === teamId);
  return termsFor(state.companies.find((c) => c.id === team?.companyId));
}
