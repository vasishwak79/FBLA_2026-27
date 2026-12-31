import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, Users, ClipboardList, Globe, DoorOpen, MessageCircleQuestion } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { canBrowseTeams, getUserMemberships, isSuperAdmin, isCompanyAdmin } from '../utils/permissions.js';
import { todayISO, formatFriendlyDate, formatFullDate, formatTimeRange, sortByDateThenTime } from '../utils/date.js';
import EmptyState from '../components/common/EmptyState.jsx';
import Badge from '../components/common/Badge.jsx';
import Avatar from '../components/common/Avatar.jsx';
import CountUp from '../components/common/CountUp.jsx';
import { getTeamIcon } from '../utils/teamIcons.js';
import { isWaitingOn } from '../utils/questions.js';
import { useTerms } from '../hooks/useTerms.js';
import { useVisibleTeams } from '../hooks/useVisibleTeams.js';
import { getTeamPage } from '../utils/teamPage.js';
import { firstName } from '../utils/people.js';
import { getMyOpenTasks, taskLink, taskStatusLabel } from '../utils/tasks.js';
import DueDate from '../components/tasks/DueDate.jsx';
import ClubToDoList from '../components/team/ClubToDoList.jsx';
import { countAdminPending, countPendingRegistrations } from '../utils/pendingCounts.js';

const TEAMS_SHOWN = 6;

export default function DashboardPage() {
  const { currentUser } = useApp();
  return isSuperAdmin(currentUser) ? <SuperAdminOverview /> : <MemberDashboard />;
}

function MemberDashboard() {
  const { state, currentUser, companiesById, teamsById, usersById } = useApp();
  const terms = useTerms();
  const isSchool = terms.kind === 'school';
  const isAdmin = isCompanyAdmin(currentUser);
  const companyId = currentUser.companyId;

  const myTeamIds = useMemo(
    () => getUserMemberships(state.memberships, currentUser.id).map((m) => m.teamId),
    [state.memberships, currentUser.id]
  );

  const upcomingTeamEvents = useMemo(() => {
    const today = todayISO();
    return state.events
      .filter((e) => myTeamIds.includes(e.teamId) && e.date >= today)
      .sort((a, b) => sortByDateThenTime(a, b))
      .slice(0, 5);
  }, [state.events, myTeamIds]);

  const upcomingPlannerItems = useMemo(() => {
    const today = todayISO();
    return state.plannerItems
      .filter((p) => p.userId === currentUser.id && !p.done && p.date >= today)
      .sort((a, b) => sortByDateThenTime(a, b))
      .slice(0, 5);
  }, [state.plannerItems, currentUser.id]);

  const myPendingResource = state.resourceRequests.filter(
    (r) => r.requestedBy === currentUser.id && (r.status === 'pending_manager' || r.status === 'pending_admin')
  ).length;

  const adminCounts = {
    ...countAdminPending(state, companyId),
    questions: state.questions.filter((q) => isWaitingOn(q, currentUser)).length,
  };

  const myTasks = getMyOpenTasks(state, currentUser.id);

  // The teams (or clubs) on this page: the ones you're in. An admin usually
  // isn't in any but can open every one, so they get all of them.
  const visibleTeams = useVisibleTeams();
  const homeTeams = isAdmin ? visibleTeams : visibleTeams.filter((t) => myTeamIds.includes(t.id));
  // Where someone with no teams yet should go: a school's clubs are joined with a code, not browsed.
  const findTeamsLink = canBrowseTeams(currentUser, terms)
    ? <Link to="/teams">Browse {terms.groups}</Link>
    : <Link to="/teams?join=1">Join with a code</Link>;
  // Schools: the latest announcements from those clubs' pages.
  const clubNews = homeTeams
    .flatMap((team) => getTeamPage(team, terms).sections
      .filter((s) => s.type === 'announcements')
      .flatMap((s) => s.items.filter((item) => item.text?.trim()).map((item) => ({ ...item, team }))))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 4);

  const outToday = state.leaveRequests.filter((l) => (
    l.companyId === companyId && l.status === 'approved' && l.startDate <= todayISO() && l.endDate >= todayISO()
  ));

  return (
    <div>
      <section className="hero-banner" aria-labelledby="welcome-heading">
        <div>
          <p className="hero-date">{formatFullDate(todayISO())}</p>
          <h1 id="welcome-heading">Welcome back, {firstName(currentUser.name)}</h1>
          <p>{companiesById[companyId]?.name} · here's what's happening across your {terms.groups}.</p>
        </div>
        <nav className="hero-actions" aria-label="Quick links">
          <Link to="/planner" className="btn"><CalendarClock size={16} aria-hidden="true" /> My planner</Link>
          <Link to="/teams" className="btn"><Users size={16} aria-hidden="true" /> {terms.Groups}</Link>
          <Link to="/rooms" className="btn"><DoorOpen size={16} aria-hidden="true" /> Rooms</Link>
          {/* The company admin is the top of the chain, so they have nobody to ask. */}
          <Link to={isAdmin ? '/questions' : '/questions?ask=1'} className="btn">
            <MessageCircleQuestion size={16} aria-hidden="true" /> {isAdmin ? 'Questions' : 'Ask a question'}
          </Link>
        </nav>
      </section>

      <div className="grid cols-3" style={{ marginBottom: '1.75em' }}>
        <div className="card stat-card">
          <span className="stat-icon"><Users size={20} aria-hidden="true" /></span>
          <div>
            <div className="stat-value"><CountUp value={homeTeams.length} /></div>
            <div className="stat-label">{homeTeams.length === 1 ? terms.Group : terms.Groups} {isAdmin ? `at your ${terms.workspace}` : 'joined'}</div>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon"><ClipboardList size={20} aria-hidden="true" /></span>
          <div>
            <div className="stat-value"><CountUp value={myPendingResource} /></div>
            <div className="stat-label">My requests in progress</div>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon"><CalendarClock size={20} aria-hidden="true" /></span>
          <div>
            <div className="stat-value"><CountUp value={upcomingPlannerItems.length} /></div>
            <div className="stat-label">Upcoming planner items</div>
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="card" style={{ marginBottom: '1.75em' }}>
          <h2 style={{ fontSize: '1.1em' }}>Needs your review</h2>
          <div className="grid cols-3">
            <Link to="/admin/accounts" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Account approvals</p>
              <h3 style={{ margin: '0.2em 0 0' }}><CountUp value={adminCounts.accounts} /></h3>
            </Link>
            <Link to="/admin/teams" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>New {terms.group} requests</p>
              <h3 style={{ margin: '0.2em 0 0' }}><CountUp value={adminCounts.teams} /></h3>
            </Link>
            <Link to="/admin/requests" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Resource requests</p>
              <h3 style={{ margin: '0.2em 0 0' }}><CountUp value={adminCounts.requests} /></h3>
            </Link>
            <Link to="/admin/rooms" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Room bookings</p>
              <h3 style={{ margin: '0.2em 0 0' }}><CountUp value={adminCounts.rooms} /></h3>
            </Link>
            {!isSchool && (
              <Link to="/admin/timeoff" className="card" style={{ textDecoration: 'none' }}>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>Manager time off</p>
                <h3 style={{ margin: '0.2em 0 0' }}><CountUp value={adminCounts.timeoff} /></h3>
              </Link>
            )}
            <Link to="/questions" className="card" style={{ textDecoration: 'none' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Questions referred to you</p>
              <h3 style={{ margin: '0.2em 0 0' }}><CountUp value={adminCounts.questions} /></h3>
            </Link>
          </div>
        </div>
      )}

      {isSchool && <ClubToDoList />}

      {myTasks.length > 0 && (
        <section className="my-tasks" aria-labelledby="my-tasks-heading">
          <h2 id="my-tasks-heading" style={{ fontSize: '1.1em' }}>Your tasks</h2>
          <ul className="grid cols-3">
            {myTasks.slice(0, 6).map((task) => (
              <li key={task.id}>
                <Link to={taskLink(task)} className="card my-task">
                  <strong>{task.title}</strong>
                  <span className="task-facts">
                    <span>{teamsById[task.teamId]?.name}</span>
                    <span>{taskStatusLabel(task.status)}</span>
                    <DueDate task={task} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {myTasks.length > 6 && <p className="field-hint">And {myTasks.length - 6} more on your {terms.groups}’ Tasks tabs.</p>}
        </section>
      )}

      <div className="grid cols-2" style={{ marginBottom: '1.75em' }}>
        <div>
          <h2 style={{ fontSize: '1.1em' }}>{isAdmin ? 'All' : 'My'} {terms.groups}</h2>
          {homeTeams.length === 0 ? (
            <EmptyState title={`No ${terms.groups} yet`} action={findTeamsLink} />
          ) : (
            <ul className="stack-list">
              {homeTeams.slice(0, TEAMS_SHOWN).map((team) => {
                const TeamIcon = getTeamIcon(team.theme?.icon);
                return (
                  <li key={team.id}>
                    <Link to={`/teams/${team.id}`} className="card person-row" style={{ textDecoration: 'none', color: 'inherit' }}>
                      <span className="team-tile-icon" style={{ background: team.theme?.accent || 'var(--accent)' }} aria-hidden="true">
                        <TeamIcon size={20} />
                      </span>
                      <span>
                        <strong>{team.name}</strong>
                        <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.88em' }}>{team.tagline}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {homeTeams.length > TEAMS_SHOWN && (
            <p className="field-hint"><Link to="/teams">See all {homeTeams.length} {terms.groups}</Link></p>
          )}
        </div>
        {isSchool ? (
          <div>
            <h2 style={{ fontSize: '1.1em' }}>Club announcements</h2>
            {clubNews.length === 0 ? (
              <EmptyState title="No announcements" description="News your clubs post on their pages shows up here." />
            ) : (
              <ul className="card club-news" style={{ listStyle: 'none', margin: 0 }}>
                {clubNews.map((item) => (
                  <li key={`${item.team.id}-${item.id}`}>
                    <Link to={`/teams/${item.team.id}`} className="club-news-team">{item.team.name}</Link>
                    {item.date && <span className="club-news-date"> · {formatFriendlyDate(item.date)}</span>}
                    <p>{item.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
        <div>
          <h2 style={{ fontSize: '1.1em' }}>Out of office today</h2>
          {outToday.length === 0 ? (
            <EmptyState title="Everyone's in" description="No approved time off today." />
          ) : (
            <ul className="card" style={{ listStyle: 'none', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
              {outToday.map((leave) => (
                <li key={leave.id} className="person-row">
                  <Avatar name={usersById[leave.userId]?.name} size="small" />
                  <span style={{ flex: 1 }}>{usersById[leave.userId]?.name}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85em' }}>back after {formatFriendlyDate(leave.endDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        )}
      </div>

      <div className="grid cols-2">
        <div>
          <h2 style={{ fontSize: '1.1em' }}>Upcoming {terms.group} events</h2>
          {upcomingTeamEvents.length === 0 ? (
            <EmptyState
              title="No upcoming events"
              description={myTeamIds.length === 0 ? `Join a ${terms.group} to see its events here.` : 'Nothing scheduled yet — check back soon.'}
              action={myTeamIds.length === 0 ? findTeamsLink : null}
            />
          ) : (
            <ul className="stack-list">
              {upcomingTeamEvents.map((event) => {
                const team = state.teams.find((t) => t.id === event.teamId);
                return (
                  <li key={event.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5em' }}>
                      <div>
                        <strong>{event.title}</strong>
                        <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.9em' }}>
                          {formatFriendlyDate(event.date)} · {formatTimeRange(event.startTime, event.endTime)} · {event.location}
                        </p>
                      </div>
                      {team && <Badge tone="accent">{team.name}</Badge>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          <h2 style={{ fontSize: '1.1em' }}>Your planner</h2>
          {upcomingPlannerItems.length === 0 ? (
            <EmptyState
              title="Planner is clear"
              description="Nothing due soon."
              action={<Link to="/planner">Open planner</Link>}
            />
          ) : (
            <ul className="stack-list">
              {upcomingPlannerItems.map((item) => (
                <li key={item.id} className="card">
                  <strong>{item.title}</strong>
                  <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.9em' }}>
                    {formatFriendlyDate(item.date)}{item.time ? ` · ${item.time}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function SuperAdminOverview() {
  const { state } = useApp();
  const pendingSignups = countPendingRegistrations(state.users);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Platform overview</h1>
          <p className="subtitle">You oversee which schools and organizations are on Commons, not their internal data.</p>
        </div>
      </div>

      <div className="grid cols-3" style={{ marginBottom: '1.75em' }}>
        <div className="card stat-card">
          <span className="stat-icon"><Globe size={20} aria-hidden="true" /></span>
          <div>
            <div className="stat-value"><CountUp value={state.companies.length} /></div>
            <div className="stat-label">Schools &amp; organizations</div>
          </div>
        </div>
        <Link to="/super/requests" className="card" style={{ textDecoration: 'none' }}>
          <ClipboardList size={20} aria-hidden="true" style={{ color: 'var(--accent)' }} />
          <h3 style={{ marginTop: '0.5em' }}><CountUp value={pendingSignups} /></h3>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>Pending registrations</p>
        </Link>
        <div className="card stat-card">
          <span className="stat-icon"><Users size={20} aria-hidden="true" /></span>
          <div>
            <div className="stat-value"><CountUp value={state.users.filter((u) => u.status === 'approved').length} /></div>
            <div className="stat-label">Total approved users</div>
          </div>
        </div>
      </div>

      <EmptyState
        title="That's the whole picture, by design"
        description="Each school's clubs and each company's teams, requests, and chats stay private to them. You approve schools and organizations, not their day-to-day work."
        action={<Link to="/super/companies">View all</Link>}
      />
    </div>
  );
}
