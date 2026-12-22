// Rules for questions that travel up the chain of command
// (pages/QuestionsPage.jsx and pages/QuestionDetailPage.jsx).
//
// A question has one holder at a time (`assignedTo`). The holder answers it,
// or refers it one level up; once it reaches the company admin (`level:
// 'admin'`), any admin of that company can pick it up.

import { isCompanyAdmin } from './permissions.js';
import { getCompanyAdmins, getChainOfCommand, describeChainRole } from './chainOfCommand.js';
import { termsFor } from './terms.js';
import { nameOf } from './people.js';

const QUESTION_STATUS = {
  open: { label: 'Waiting for an answer', tone: 'warning' },
  answered: { label: 'Answered', tone: 'success' },
  resolved: { label: 'Resolved', tone: 'neutral' },
};

/** True when the question is waiting on this person to answer or refer it. */
export function isWaitingOn(question, user) {
  if (question.status !== 'open') return false;
  if (question.assignedTo === user.id) return true;
  return question.level === 'admin' && isCompanyAdmin(user) && user.companyId === question.companyId;
}

/** The asker, everyone who handled it, and (once it reaches the top) the company's admins. */
export function canSeeQuestion(question, user) {
  if (question.companyId !== user.companyId) return false;
  if (question.askedBy === user.id || question.assignedTo === user.id) return true;
  if (question.thread.some((entry) => entry.by === user.id || entry.to === user.id)) return true;
  return question.level === 'admin' && isCompanyAdmin(user);
}

/** The holder can answer while it waits on them, and add to their answer afterward. */
export function canAnswer(question, user) {
  if (question.askedBy === user.id) return false;
  return isWaitingOn(question, user) || (question.status === 'answered' && question.assignedTo === user.id);
}

/** Who the question goes to if its holder refers it up, or null at the top of the chain. */
export function referTarget(state, question) {
  if (question.level === 'admin') return null;
  const admin = getCompanyAdmins(state.users, question.companyId)[0];
  return admin && admin.id !== question.askedBy ? admin : null;
}

/** Everyone the question has been with, in order: the asker, then each holder. */
function questionPath(question) {
  const path = [question.askedBy];
  question.thread.forEach((entry) => {
    if ((entry.kind === 'asked' || entry.kind === 'referred') && entry.to) path.push(entry.to);
  });
  return path;
}

/** Newest activity first. */
/** The status badge for a question: open ones say who has it right now. */
export function questionBadge(question, waitingOnMe, holderName) {
  if (question.status !== 'open') return QUESTION_STATUS[question.status];
  return waitingOnMe ? { tone: 'warning', label: 'Waiting on you' } : { tone: 'info', label: `With ${holderName}` };
}

export function sortByUpdated(a, b) {
  // Parsed, because saved times mix time-zone offsets and UTC.
  return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
}

/**
 * The places a new question can start (each team you're on, plus company-wide)
 * and the chain each one would climb, for the ask form.
 */
export function questionRoutes(state, user) {
  const myTeams = state.memberships
    .filter((m) => m.userId === user.id)
    .map((m) => state.teams.find((t) => t.id === m.teamId))
    .filter(Boolean);
  const terms = termsFor(state.companies.find((c) => c.id === user.companyId));
  const options = [
    ...myTeams.map((team) => ({ key: team.id, teamId: team.id, label: team.name })),
    { key: 'company', teamId: null, label: `Something else (${terms.workspace}-wide)` },
  ];

  return options
    .map((option) => {
      const chain = getChainOfCommand(state, user, option.teamId);
      if (chain.length === 0) return null;
      const [first, next] = chain;
      const steps = [
        { key: 'you', name: user.name, caption: 'You', state: 'done' },
        ...chain.map((step, index) => ({
          key: step.userId,
          name: nameOf(state, step.userId),
          caption: `${describeChainRole(state, step.userId, option.teamId)} · ${index === 0 ? 'gets it first' : 'if referred up'}`,
          state: index === 0 ? 'current' : 'upcoming',
        })),
      ];
      const hint = next
        ? `${nameOf(state, first.userId)} gets it first. If they can't answer, they can refer it up to ${nameOf(state, next.userId)}.`
        : `It goes straight to ${nameOf(state, first.userId)}, the top of your company's chain.`;
      return { ...option, steps, hint };
    })
    .filter(Boolean);
}

/** The question's journey so far as ChainPath steps, plus who is next if it's still open. */
export function questionPathSteps(state, question) {
  const path = questionPath(question);
  const wasAnswered = question.thread.some((entry) => entry.kind === 'answer');
  const steps = path.map((userId, index) => {
    const role = describeChainRole(state, userId, question.teamId);
    let caption = wasAnswered ? `${role} · answered` : role;
    let stepState = 'done';
    if (index === 0) caption = 'Asked';
    else if (index < path.length - 1) caption = `${role} · referred it up`;
    else if (question.status === 'open') {
      caption = `${role} · has it now`;
      stepState = 'current';
    }
    return { key: `${userId}-${index}`, name: nameOf(state, userId), caption, state: stepState };
  });

  const next = question.status === 'open' ? referTarget(state, question) : null;
  if (next) {
    steps.push({ key: 'next', name: next.name, caption: `${describeChainRole(state, next.id, question.teamId)} · if referred up`, state: 'upcoming' });
  }
  return steps;
}
