import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { findClubByCode } from '../../utils/joinCodes.js';
import Modal from '../common/Modal.jsx';
import JoinClubForm from '../../forms/JoinClubForm.jsx';

/** A school's "Join with code" dialog. Joining opens the club, since its name wasn't shown before. */
export default function JoinClubModal({ onClose }) {
  const { state, dispatch, currentUser, pushToast } = useApp();
  const navigate = useNavigate();

  const handleJoin = (club) => {
    dispatch({ type: 'JOIN_TEAM_WITH_CODE', userId: currentUser.id, teamId: club.id, code: club.joinCode });
    pushToast(`Joined ${club.name}!`);
    onClose();
    navigate(`/teams/${club.id}`);
  };

  const handleApply = (club, message) => {
    dispatch({ type: 'REQUEST_JOIN_TEAM', userId: currentUser.id, teamId: club.id, message });
    pushToast(`Application sent. The advisor of ${club.name} will review it.`);
    onClose();
  };

  return (
    <Modal title="Join a club" onClose={onClose}>
      <JoinClubForm
        findClub={(code) => findClubByCode(state, currentUser, code)}
        onJoin={handleJoin}
        onApply={handleApply}
        onCancel={onClose}
      />
    </Modal>
  );
}
