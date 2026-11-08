import React, { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { isCompanyAdmin } from '../utils/permissions.js';
import { getChainOfCommand } from '../utils/chainOfCommand.js';
import { nextId } from '../utils/id.js';
import { formatRelativeTime } from '../utils/date.js';
import {
  QUESTION_STATUS, isWaitingOn, canSeeQuestion, questionRoutes, questionPathSteps, sortByUpdated,
} from '../utils/questions.js';
import Modal from '../components/common/Modal.jsx';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ChainPath from '../components/questions/ChainPath.jsx';
import { useTerms } from '../hooks/useTerms.js';
import AskQuestionForm from '../forms/AskQuestionForm.jsx';

/** /questions: questions you asked, and questions sent to you (answer them, or refer them up). */
export default function QuestionsPage() {
  const { state, dispatch, currentUser, usersById, teamsById, pushToast } = useApp();
  const terms = useTerms();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  // The company admin is the top of the chain: questions come to them, and there is nobody above to ask.
  const isTopOfChain = isCompanyAdmin(currentUser);

  const visible = useMemo(
    () => state.questions.filter((q) => canSeeQuestion(q, currentUser)).sort(sortByUpdated),
    [state.questions, currentUser]
  );
  const askedByMe = visible.filter((q) => q.askedBy === currentUser.id);
  const sentToMe = visible.filter((q) => q.askedBy !== currentUser.id);
  const waitingCount = sentToMe.filter((q) => isWaitingOn(q, currentUser)).length;

  const routes = useMemo(() => questionRoutes(state, currentUser), [state, currentUser]);
  const canAsk = !isTopOfChain && routes.length > 0;

  const views = [
    ...(canAsk ? [{ key: 'asked', label: 'Asked by me', items: askedByMe }] : []),
    { key: 'for-me', label: 'Sent to me', items: sentToMe, count: waitingCount },
  ];
  const requestedView = searchParams.get('view');
  const defaultView = waitingCount > 0 || !canAsk ? 'for-me' : 'asked';
  const view = views.find((v) => v.key === requestedView) || views.find((v) => v.key === defaultView);
  const showAskForm = canAsk && searchParams.get('ask') === '1';

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: key === 'ask' });
  };

  const handleAsk = ({ teamId, subject, text }) => {
    const [first] = getChainOfCommand(state, currentUser, teamId);
    if (!first) return;
    const id = nextId('question');
    dispatch({
      type: 'ASK_QUESTION',
      question: {
        id,
        companyId: currentUser.companyId,
        teamId,
        askedBy: currentUser.id,
        subject,
        text,
        assignedTo: first.userId,
        level: first.level,
      },
    });
    pushToast(`Question sent to ${usersById[first.userId]?.name}.`);
    navigate(`/questions/${id}`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Questions</h1>
          <p className="subtitle">
            {isTopOfChain
              ? `You're the top of your ${terms.workspace}'s chain of command. Questions your ${terms.leader}s refer up land here.`
              : 'Ask the person above you. If they can’t answer, they can refer it up the chain for you.'}
          </p>
        </div>
        {canAsk && (
          <button type="button" className="primary" onClick={() => setParam('ask', '1')}>
            <Plus size={16} aria-hidden="true" /> Ask a question
          </button>
        )}
      </div>

      {views.length > 1 && (
        <div className="tabs" role="tablist" aria-label="Question lists">
          {views.map((v) => (
            <button
              key={v.key}
              type="button"
              role="tab"
              aria-selected={view.key === v.key}
              onClick={() => setParam('view', v.key)}
            >
              {v.label}
              {v.count > 0 && <span className="tab-count"><span className="sr-only">, </span>{v.count}<span className="sr-only"> waiting on you</span></span>}
            </button>
          ))}
        </div>
      )}

      {view.items.length === 0 ? (
        <EmptyState
          title={view.key === 'asked' ? "You haven't asked anything yet" : 'Nothing has been sent to you'}
          description={view.key === 'asked'
            ? `Questions go to your ${terms.leader} first. You can follow every step here.`
            : 'When someone below you asks a question, or one is referred up to you, it shows up here.'}
          action={view.key === 'asked' && canAsk
            ? <button type="button" className="primary small" onClick={() => setParam('ask', '1')}>Ask a question</button>
            : null}
        />
      ) : (
        <ul className="question-list">
          {view.items.map((question) => (
            <li key={question.id}>
              <QuestionCard
                question={question}
                waitingOnMe={isWaitingOn(question, currentUser)}
                askerName={usersById[question.askedBy]?.name}
                holderName={usersById[question.assignedTo]?.name}
                teamName={teamsById[question.teamId]?.name || `${terms.Workspace}-wide`}
                steps={questionPathSteps(state, question)}
              />
            </li>
          ))}
        </ul>
      )}

      {showAskForm && (
        <Modal title="Ask a question" onClose={() => setParam('ask', '')}>
          <AskQuestionForm routes={routes} onSubmit={handleAsk} onCancel={() => setParam('ask', '')} />
        </Modal>
      )}
    </div>
  );
}

function QuestionCard({ question, waitingOnMe, askerName, holderName, teamName, steps }) {
  let badge = QUESTION_STATUS[question.status];
  if (question.status === 'open') {
    badge = waitingOnMe ? { tone: 'warning', label: 'Waiting on you' } : { tone: 'info', label: `With ${holderName}` };
  }

  return (
    <Link to={`/questions/${question.id}`} className="card question-card">
      <div className="question-card-top">
        <strong className="question-card-subject">{question.subject}</strong>
        <Badge tone={badge.tone}>{badge.label}</Badge>
      </div>
      <p className="question-card-meta">
        Asked by {askerName} · {teamName} · updated {formatRelativeTime(question.updatedAt)}
      </p>
      <ChainPath steps={steps} label="Where this question has been" />
    </Link>
  );
}
