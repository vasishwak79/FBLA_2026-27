import React, { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, CornerRightUp, CircleCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { describeChainRole } from '../utils/chainOfCommand.js';
import { formatFullDate, toISODate } from '../utils/date.js';
import {
  QUESTION_STATUS, isWaitingOn, canSeeQuestion, canAnswer, referTarget, questionPathSteps,
} from '../utils/questions.js';
import Modal from '../components/common/Modal.jsx';
import Badge from '../components/common/Badge.jsx';
import ChainPath from '../components/questions/ChainPath.jsx';
import QuestionThread from '../components/questions/QuestionThread.jsx';
import QuestionReplyForm from '../forms/QuestionReplyForm.jsx';
import ReferQuestionForm from '../forms/ReferQuestionForm.jsx';
import { useTerms } from '../hooks/useTerms.js';

/** /questions/:questionId — the thread, the path it has taken, and whatever you can do next. */
export default function QuestionDetailPage() {
  const { questionId } = useParams();
  const { state, dispatch, currentUser, usersById, teamsById, pushToast } = useApp();
  const terms = useTerms();
  const [showRefer, setShowRefer] = useState(false);

  const question = state.questions.find((q) => q.id === questionId);
  if (!question || !canSeeQuestion(question, currentUser)) return <Navigate to="/questions" replace />;

  const asker = usersById[question.askedBy];
  const holder = usersById[question.assignedTo];
  const isAsker = question.askedBy === currentUser.id;
  const waitingOnMe = isWaitingOn(question, currentUser);
  const target = waitingOnMe ? referTarget(state, question) : null;
  const team = teamsById[question.teamId];
  const firstName = (user) => user?.name.split(' ')[0] || 'them';

  let badge = QUESTION_STATUS[question.status];
  if (question.status === 'open') {
    badge = waitingOnMe ? { tone: 'warning', label: 'Waiting on you' } : { tone: 'info', label: `With ${holder?.name}` };
  }

  const act = (action, message) => {
    dispatch({ ...action, questionId: question.id, by: currentUser.id });
    pushToast(message);
  };

  return (
    <div className="question-detail">
      <Link to="/questions" className="back-link"><ArrowLeft size={14} aria-hidden="true" /> All questions</Link>

      <div className="page-header">
        <div>
          <h1>{question.subject}</h1>
          <p className="subtitle">
            Asked by {isAsker ? 'you' : asker?.name} · {team ? team.name : `${terms.Workspace}-wide`} ·{' '}
            {formatFullDate(toISODate(new Date(question.createdAt)))}
          </p>
        </div>
        <Badge tone={badge.tone}>{badge.label}</Badge>
      </div>

      <section className="card" aria-labelledby="question-path-heading" style={{ marginBottom: '1.25em' }}>
        <h2 id="question-path-heading" className="question-section-title">Path through the chain of command</h2>
        <ChainPath steps={questionPathSteps(state, question)} label="Where this question has been" />
      </section>

      <section aria-labelledby="question-thread-heading">
        <h2 id="question-thread-heading" className="question-section-title">Conversation</h2>
        <QuestionThread question={question} />
      </section>

      {/* What you can do depends on where you sit on this question. */}
      {waitingOnMe && (
        <section className="card question-actions" aria-labelledby="question-answer-heading">
          <h2 id="question-answer-heading" className="question-section-title">Your answer</h2>
          <QuestionReplyForm
            id="question-answer"
            label={`Answer ${firstName(asker)}`}
            submitLabel="Send answer"
            placeholder="Write your answer."
            onSubmit={(text) => act({ type: 'ANSWER_QUESTION', text }, `Answer sent to ${asker?.name}.`)}
          >
            {target && (
              <button type="button" className="ghost" onClick={() => setShowRefer(true)}>
                <CornerRightUp size={15} aria-hidden="true" /> Refer up to {target.name}
              </button>
            )}
          </QuestionReplyForm>
          <p className="field-hint">
            {target
              ? `Not yours to answer? Refer it up to ${target.name} (${describeChainRole(state, target.id, question.teamId)}). ${firstName(asker)} will see who has it.`
              : "You're the top of the chain, so this one is yours to answer."}
          </p>
        </section>
      )}

      {!waitingOnMe && canAnswer(question, currentUser) && (
        <section className="card question-actions" aria-labelledby="question-add-heading">
          <h2 id="question-add-heading" className="question-section-title">Add to your answer</h2>
          <QuestionReplyForm
            id="question-add"
            label="More detail"
            submitLabel="Send"
            onSubmit={(text) => act({ type: 'ANSWER_QUESTION', text }, 'Added to your answer.')}
          />
        </section>
      )}

      {isAsker && (
        <section className="card question-actions" aria-labelledby="question-followup-heading">
          <h2 id="question-followup-heading" className="question-section-title">
            {question.status === 'resolved' ? 'Need more help?' : 'Reply'}
          </h2>
          <QuestionReplyForm
            id="question-followup"
            label={question.status === 'answered' ? 'Ask a follow-up' : question.status === 'resolved' ? 'Reopen with a follow-up' : 'Add more detail'}
            submitLabel="Send"
            hint={`Goes to ${holder?.name}.`}
            onSubmit={(text) => act({ type: 'FOLLOW_UP_QUESTION', text }, `Sent to ${holder?.name}.`)}
          >
            {question.status !== 'resolved' && (
              <button
                type="button"
                className="ghost"
                onClick={() => act({ type: 'RESOLVE_QUESTION' }, 'Marked resolved.')}
              >
                <CircleCheck size={15} aria-hidden="true" />
                {question.status === 'answered' ? ' Mark resolved' : ' I no longer need an answer'}
              </button>
            )}
          </QuestionReplyForm>
        </section>
      )}

      {!isAsker && !waitingOnMe && question.status === 'open' && (
        <p className="field-hint" style={{ marginTop: '1em' }}>
          {holder?.name} has this question now. You'll be notified when it's answered.
        </p>
      )}

      {showRefer && target && (
        <Modal title="Refer up the chain" onClose={() => setShowRefer(false)}>
          <ReferQuestionForm
            targetName={target.name}
            targetRole={describeChainRole(state, target.id, question.teamId)}
            askerName={asker?.name}
            onSubmit={(note) => {
              act({ type: 'REFER_QUESTION', to: target.id, note }, `Referred to ${target.name}.`);
              setShowRefer(false);
            }}
            onCancel={() => setShowRefer(false)}
          />
        </Modal>
      )}
    </div>
  );
}
