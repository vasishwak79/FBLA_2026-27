import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useTerms } from '../../hooks/useTerms.js';
import { nameOf } from '../../utils/people.js';
import { sortPolls } from '../../utils/polls.js';
import Modal from '../common/Modal.jsx';
import EmptyState from '../common/EmptyState.jsx';
import PollCard from '../polls/PollCard.jsx';
import PollForm from '../../forms/PollForm.jsx';

/** A school club's polls: advisors and officers ask, and every member gets one vote. */
export default function TeamPollsTab({ team, canManage }) {
  const { state, dispatch, currentUser, pushToast } = useApp();
  const terms = useTerms();
  const [showForm, setShowForm] = useState(false);
  const polls = sortPolls(state.polls.filter((p) => p.teamId === team.id));

  const postPoll = (values) => {
    dispatch({ type: 'ADD_POLL', teamId: team.id, by: currentUser.id, ...values });
    pushToast(`Poll posted. Everyone in ${team.name} was told about it.`);
    setShowForm(false);
  };

  const vote = (poll, optionId) => {
    dispatch({ type: 'VOTE_POLL', pollId: poll.id, userId: currentUser.id, optionId });
    pushToast('Your vote is in.');
  };

  const closePoll = (poll) => {
    if (!window.confirm(`Close “${poll.question}”? Nobody can vote after that, and everyone hears the result.`)) return;
    dispatch({ type: 'CLOSE_POLL', pollId: poll.id, by: currentUser.id });
    pushToast('Poll closed.');
  };

  const deletePoll = (poll) => {
    if (!window.confirm(`Delete “${poll.question}” and its votes?`)) return;
    dispatch({ type: 'DELETE_POLL', pollId: poll.id });
    pushToast('Poll deleted.');
  };

  return (
    <div>
      <div className="page-header">
        <h2 style={{ fontSize: '1.1em', margin: 0 }}>Polls</h2>
        {canManage && (
          <button type="button" className="primary small" onClick={() => setShowForm(true)}>
            <Plus size={15} aria-hidden="true" /> New poll
          </button>
        )}
      </div>

      {polls.length === 0 ? (
        <EmptyState
          title="No polls yet"
          description={canManage
            ? `Ask the ${terms.group} something, like which day to meet.`
            : `When your ${terms.leader} or an ${terms.lead} asks the ${terms.group} something, you can vote here.`}
        />
      ) : (
        <ul className="grid cols-2 poll-list">
          {polls.map((poll) => (
            <PollCard
              key={poll.id}
              poll={poll}
              currentUserId={currentUser.id}
              authorName={nameOf(state, poll.createdBy)}
              canManage={canManage}
              onVote={(optionId) => vote(poll, optionId)}
              onClose={() => closePoll(poll)}
              onDelete={() => deletePoll(poll)}
            />
          ))}
        </ul>
      )}

      {showForm && (
        <Modal title="New poll" onClose={() => setShowForm(false)}>
          <PollForm onSubmit={postPoll} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}
