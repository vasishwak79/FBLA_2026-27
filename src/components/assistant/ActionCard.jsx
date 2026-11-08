import React from 'react';
import { Link } from 'react-router-dom';
import {
  DoorOpen, Plane, CalendarCheck, ClipboardList, MessageCircleQuestion, CalendarPlus, Check, AlertTriangle, CircleX,
} from 'lucide-react';

const ICONS = {
  request_room: DoorOpen,
  request_time_off: Plane,
  add_planner_item: CalendarCheck,
  request_resource: ClipboardList,
  ask_question: MessageCircleQuestion,
  add_team_event: CalendarPlus,
};

/**
 * Something the assistant filled in, shown for the person to check. Nothing
 * is saved until they press the confirm button; problems found by
 * utils/assistantActions.js are listed, and errors hide the confirm button.
 */
export default function ActionCard({ message, onConfirm, onCancel, onFollowLink }) {
  const { action, status, resultLink } = message;
  const Icon = ICONS[action.name] || ClipboardList;
  const headingId = `action-${message.id}`;
  const blocked = action.errors.length > 0;

  return (
    <div className={`action-card is-${status}`} role="group" aria-labelledby={headingId}>
      <div className="action-card-head">
        <span className="action-card-icon" aria-hidden="true"><Icon size={16} /></span>
        <strong id={headingId}>{action.title}</strong>
        <span className="action-card-status">
          {status === 'pending' && (blocked ? 'Needs changes' : 'Check and confirm')}
          {status === 'done' && 'Sent'}
          {status === 'cancelled' && 'Cancelled'}
        </span>
      </div>

      <dl className="action-card-fields">
        {action.fields.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {action.route && <p className="action-card-route">{action.route}</p>}
      {action.errors.map((error) => (
        <p key={error} className="action-card-problem is-error"><CircleX size={14} aria-hidden="true" /> {error}</p>
      ))}
      {action.warnings.map((warning) => (
        <p key={warning} className="action-card-problem is-warning"><AlertTriangle size={14} aria-hidden="true" /> {warning}</p>
      ))}

      {status === 'pending' && (
        <div className="action-card-actions">
          {!blocked && (
            <button type="button" className="primary small" onClick={onConfirm}>
              <Check size={14} aria-hidden="true" /> {action.confirmLabel}
            </button>
          )}
          <button type="button" className="ghost small" onClick={onCancel}>Cancel</button>
          {blocked && (
            <Link to={action.formLink} className="action-card-link" onClick={onFollowLink}>Do it with the form instead</Link>
          )}
        </div>
      )}
      {status === 'done' && resultLink && (
        <Link to={resultLink} className="action-card-link" onClick={onFollowLink}>View it</Link>
      )}
    </div>
  );
}
