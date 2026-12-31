import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { formatFriendlyDate } from '../../utils/date.js';
import { canReturn, equipmentStatus, isAvailable, isLate } from '../../utils/equipment.js';
import Badge from '../common/Badge.jsx';

/** One piece of club equipment: whether it's free, who has it, and when it's due back. */
export default function EquipmentCard({
  item, usersById, currentUserId, canManage, onCheckOut, onReturn, onEdit, onDelete,
}) {
  const { loan } = item;
  const status = equipmentStatus(item);
  const isMine = loan?.userId === currentUserId;
  const personName = (id) => (id === currentUserId ? 'You' : usersById[id]?.name || 'Someone who left');
  const history = item.history || [];

  return (
    <li className="card equipment-card">
      <div className="equipment-heading">
        <h3>{item.name}</h3>
        <Badge tone={status.tone}>{status.label}</Badge>
      </div>
      {item.location && <p className="meta-line">{item.location}</p>}
      {item.notes && <p className="equipment-notes">{item.notes}</p>}
      {loan && (
        <p className={`equipment-loan${isLate(item) ? ' is-late' : ''}`}>
          <strong>{personName(loan.userId)}</strong> {isMine ? 'have' : 'has'} it: {loan.purpose}.{' '}
          {isLate(item) ? 'It was due back' : 'Due back'} {formatFriendlyDate(loan.dueOn)}.
        </p>
      )}

      <div className="page-actions equipment-actions">
        {/* One button that changes role, so keyboard focus stays put after borrowing or returning. */}
        {(isAvailable(item) || canReturn(item, currentUserId, canManage)) && (
          <button
            type="button"
            className={loan ? 'ghost small' : 'primary small'}
            aria-label={`${loan ? (isMine ? 'Return' : 'Mark returned:') : 'Check out'} ${item.name}`}
            onClick={loan ? onReturn : onCheckOut}
          >
            {loan ? (isMine ? 'Return' : 'Mark returned') : 'Check out'}
          </button>
        )}
        {canManage && (
          <button type="button" className="ghost icon-btn small" aria-label={`Edit ${item.name}`} onClick={onEdit}>
            <Pencil size={14} aria-hidden="true" />
          </button>
        )}
        {/* Something that's borrowed has to come back before it can be removed. */}
        {canManage && !loan && (
          <button type="button" className="danger icon-btn small" aria-label={`Remove ${item.name}`} onClick={onDelete}>
            <Trash2 size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      {canManage && history.length > 0 && (
        <details className="equipment-history">
          <summary>Past check-outs</summary>
          <ul>
            {history.map((past) => (
              <li key={`${past.userId}-${past.takenOn}-${past.returnedOn}`}>
                {personName(past.userId)}: {formatFriendlyDate(past.takenOn)} to {formatFriendlyDate(past.returnedOn)}
                {past.returnedOn > past.dueOn && ' (returned late)'}
              </li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
}
