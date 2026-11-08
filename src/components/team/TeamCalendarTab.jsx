import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, Plane, Mail } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useSendEmail } from '../../hooks/useReminders.js';
import { eventToReminder, buildSingleReminderEmail, describeEmailResult } from '../../utils/reminders.js';
import { todayISO, shiftMonth, formatFullDate, formatTimeRange, sortByDateThenTime, eachDayInRange } from '../../utils/date.js';
import CalendarGrid from '../calendar/CalendarGrid.jsx';
import Modal from '../common/Modal.jsx';
import Avatar from '../common/Avatar.jsx';
import Badge from '../common/Badge.jsx';
import EventForm from '../../forms/EventForm.jsx';
import LeaveRequestForm, { LEAVE_TYPES } from '../../forms/LeaveRequestForm.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { useTerms } from '../../hooks/useTerms.js';

/**
 * The team's shared calendar: events (added by managers/leads) plus who is
 * out of office. Any member can pick a day and request time off from here.
 */
export default function TeamCalendarTab({ team, canManage, isManager }) {
  const { state, dispatch, currentUser, usersById, pushToast } = useApp();
  const terms = useTerms();
  // Time off is a workplace feature; school clubs only have events.
  const hasTimeOff = terms.kind !== 'school';
  const sendEmail = useSendEmail();
  const today = todayISO();
  const [monthISO, setMonthISO] = useState(today);
  const [selectedISO, setSelectedISO] = useState(today);
  const [modalMode, setModalMode] = useState(null);

  const teamEvents = useMemo(
    () => state.events.filter((e) => e.teamId === team.id),
    [state.events, team.id]
  );

  // Teammates see approved time off; you also see your own pending requests.
  const visibleLeaves = useMemo(
    () => state.leaveRequests.filter((l) => (
      l.teamId === team.id && (l.status === 'approved' || (l.status === 'pending' && l.userId === currentUser.id))
    )),
    [state.leaveRequests, team.id, currentUser.id]
  );

  const itemsByDate = useMemo(() => {
    const map = {};
    const push = (iso, item) => {
      if (!map[iso]) map[iso] = [];
      map[iso].push(item);
    };
    teamEvents.forEach((event) => push(event.date, { kind: 'event', ...event }));
    visibleLeaves.forEach((leave) => {
      eachDayInRange(leave.startDate, leave.endDate).forEach((iso) => push(iso, { kind: 'leave', ...leave }));
    });
    return map;
  }, [teamEvents, visibleLeaves]);

  const selectedItems = itemsByDate[selectedISO] || [];
  const selectedDayEvents = selectedItems.filter((i) => i.kind === 'event').sort((a, b) => sortByDateThenTime(a, b));
  const selectedDayLeaves = selectedItems.filter((i) => i.kind === 'leave');
  const iAmOffSelectedDay = selectedDayLeaves.some((l) => l.userId === currentUser.id);

  const upcomingEvents = useMemo(
    () => teamEvents.filter((e) => e.date >= today).sort((a, b) => sortByDateThenTime(a, b)).slice(0, 6),
    [teamEvents, today]
  );

  const closeModal = () => setModalMode(null);

  const handleCreate = (values) => {
    dispatch({ type: 'ADD_EVENT', event: { ...values, teamId: team.id, createdBy: currentUser.id } });
    pushToast('Event added to the team calendar.');
    closeModal();
  };

  const handleUpdate = (eventId, values) => {
    dispatch({ type: 'UPDATE_EVENT', eventId, patch: values });
    pushToast('Event updated.');
    closeModal();
  };

  const handleDelete = (eventId) => {
    if (!window.confirm('Delete this event?')) return;
    dispatch({ type: 'DELETE_EVENT', eventId });
    pushToast('Event deleted.');
  };

  const handleEmailReminder = async (event) => {
    const reminder = eventToReminder(event, team);
    const result = await sendEmail({ ...buildSingleReminderEmail(currentUser, reminder), refKeys: [reminder.key] });
    pushToast(describeEmailResult(result));
  };

  // A manager cannot approve their own time off, so theirs goes up to the company admin.
  const approverRole = isManager ? 'admin' : 'manager';

  const handleLeaveSubmit = (values) => {
    dispatch({
      type: 'SUBMIT_LEAVE',
      leave: { ...values, companyId: team.companyId, teamId: team.id, userId: currentUser.id, approverRole },
    });
    pushToast(`Time-off request sent to ${isManager ? 'your company admin' : 'your manager'}.`);
    closeModal();
  };

  return (
    <div>
      <div className="page-header">
        <h2 style={{ fontSize: '1.1em', margin: 0 }}>{terms.Group} calendar</h2>
        <div className="page-actions">
          {hasTimeOff && (
            <button type="button" className="ghost small" onClick={() => setModalMode({ mode: 'leave', date: selectedISO })}>
              <Plane size={15} aria-hidden="true" /> Request time off
            </button>
          )}
          {canManage && (
            <button type="button" className="primary small" onClick={() => setModalMode({ mode: 'add', date: selectedISO })}>
              <Plus size={15} aria-hidden="true" /> Add event
            </button>
          )}
        </div>
      </div>

      <div className="grid cols-2">
        <div>
          <CalendarGrid
            monthISO={monthISO}
            onPrevMonth={() => setMonthISO(shiftMonth(monthISO, -1))}
            onNextMonth={() => setMonthISO(shiftMonth(monthISO, 1))}
            itemsByDate={itemsByDate}
            selectedISO={selectedISO}
            onSelectDate={setSelectedISO}
          />
          <div className="calendar-legend">
            <span><span className="calendar-day-dot" /> Event</span>
            {hasTimeOff && <span><span className="calendar-day-dot is-leave" /> Time off</span>}
            <span>Shaded days are weekends</span>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '1em' }}>{formatFullDate(selectedISO)}</h3>
          {selectedDayEvents.length === 0 && selectedDayLeaves.length === 0 && (
            <EmptyState
              title="Nothing scheduled"
              description="Pick any day to add to it."
              action={hasTimeOff && !iAmOffSelectedDay && (
                <button type="button" className="ghost small" onClick={() => setModalMode({ mode: 'leave', date: selectedISO })}>
                  Request this day off
                </button>
              )}
            />
          )}

          {selectedDayEvents.length > 0 && (
            <ul style={{ listStyle: 'none', margin: '0 0 1em', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
              {selectedDayEvents.map((event) => (
                <li key={event.id} className="card day-agenda-item">
                  <div>
                    <strong>{event.title}</strong>
                    <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.85em' }}>
                      {formatTimeRange(event.startTime, event.endTime)}{event.location ? ` · ${event.location}` : ''}
                    </p>
                    {event.description && <p style={{ margin: '0.3em 0 0', fontSize: '0.88em' }}>{event.description}</p>}
                  </div>
                  <div style={{ display: 'flex', gap: '0.3em' }}>
                    <button type="button" className="ghost icon-btn small" aria-label={`Email me a reminder for ${event.title}`} title="Email me a reminder" onClick={() => handleEmailReminder(event)}>
                      <Mail size={14} aria-hidden="true" />
                    </button>
                    {canManage && (
                      <>
                        <button type="button" className="ghost icon-btn small" aria-label={`Edit ${event.title}`} onClick={() => setModalMode({ mode: 'edit', event })}>
                          <Pencil size={14} aria-hidden="true" />
                        </button>
                        <button type="button" className="danger icon-btn small" aria-label={`Delete ${event.title}`} onClick={() => handleDelete(event.id)}>
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {selectedDayLeaves.length > 0 && (
            <div className="card" style={{ marginBottom: '1em' }}>
              <h4 style={{ fontSize: '0.9em' }}>Out of office</h4>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5em' }}>
                {selectedDayLeaves.map((leave) => (
                  <li key={leave.id} className="person-row">
                    <Avatar name={usersById[leave.userId]?.name} size="small" />
                    <span style={{ flex: 1 }}>{usersById[leave.userId]?.name}</span>
                    <Badge tone={leave.status === 'approved' ? 'neutral' : 'warning'}>
                      {leave.status === 'approved' ? LEAVE_TYPES[leave.type] : 'Pending approval'}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <h3 style={{ fontSize: '1em', marginTop: '1.25em' }}>Coming up</h3>
          {upcomingEvents.length === 0 ? (
            <EmptyState title="No upcoming events" />
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.4em' }}>
              {upcomingEvents.map((event) => (
                <li key={event.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4em 0', borderBottom: '1px solid var(--border)' }}>
                  <span>{event.title}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85em' }}>{event.date}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {modalMode && modalMode.mode === 'leave' && (
        <Modal title="Request time off" onClose={closeModal}>
          <LeaveRequestForm
            initialDate={modalMode.date}
            approverLabel={isManager ? 'your company admin' : `${usersById[team.advisorId]?.name || 'your manager'}`}
            onSubmit={handleLeaveSubmit}
            onCancel={closeModal}
          />
        </Modal>
      )}

      {modalMode && modalMode.mode !== 'leave' && (
        <Modal title={modalMode.mode === 'edit' ? 'Edit event' : 'Add event'} onClose={closeModal}>
          <EventForm
            initialValues={modalMode.mode === 'edit' ? modalMode.event : { date: modalMode.date }}
            onSubmit={(values) => (modalMode.mode === 'edit' ? handleUpdate(modalMode.event.id, values) : handleCreate(values))}
            onCancel={closeModal}
          />
        </Modal>
      )}
    </div>
  );
}
