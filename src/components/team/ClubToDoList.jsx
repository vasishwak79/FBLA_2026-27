import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { formatFriendlyDate } from '../../utils/date.js';
import { getMyOpenPolls, pollLink } from '../../utils/polls.js';
import { equipmentLink, getMyLoans, isLate } from '../../utils/equipment.js';
import Badge from '../common/Badge.jsx';

/**
 * On Home at a school: polls waiting for your vote and equipment you have to
 * return. Shows nothing when there's neither. (At a company, Home lists your
 * tasks instead; both use the same card styles.)
 */
export default function ClubToDoList() {
  const { state, currentUser, teamsById } = useApp();
  const loans = getMyLoans(state, currentUser.id);
  const polls = getMyOpenPolls(state, currentUser.id);
  if (loans.length + polls.length === 0) return null;

  return (
    <section className="my-tasks" aria-labelledby="club-todo-heading">
      <h2 id="club-todo-heading" style={{ fontSize: '1.1em' }}>For you to do</h2>
      <ul className="grid cols-3">
        {loans.map((item) => (
          <li key={item.id}>
            <Link to={equipmentLink(item)} className="card my-task">
              <strong>Return {item.name}</strong>
              <span className="task-facts">
                <span>{teamsById[item.teamId]?.name}</span>
                <span>Due {formatFriendlyDate(item.loan.dueOn)}</span>
                {isLate(item) && <Badge tone="danger">Late</Badge>}
              </span>
            </Link>
          </li>
        ))}
        {polls.map((poll) => (
          <li key={poll.id}>
            <Link to={pollLink(poll)} className="card my-task">
              <strong>Vote: {poll.question}</strong>
              <span className="task-facts">
                <span>{teamsById[poll.teamId]?.name}</span>
                {poll.closesOn && <span>Vote by {formatFriendlyDate(poll.closesOn)}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
