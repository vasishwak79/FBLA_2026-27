import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { todayISO, shiftMonth, formatFullDate, formatTimeRange, sortByDateThenTime } from '../../utils/date.js';
import CalendarGrid from '../calendar/CalendarGrid.jsx';
import Modal from '../common/Modal.jsx';
import EventForm from '../../forms/EventForm.jsx';
import EmptyState from '../common/EmptyState.jsx';

export default function ClubCalendarTab({ club, canManage }) {
  const { state, dispatch, currentUser, pushToast } = useApp();
  const today = todayISO();
  const [monthISO, setMonthISO] = useState(today);
  const [selectedISO, setSelectedISO] = useState(today);
  const [modalMode, setModalMode] = useState(null);

  const clubEvents = useMemo(
    () => state.events.filter((e) => e.clubId === club.id),
    [state.events, club.id]
  );

  const itemsByDate = useMemo(() => {
    const map = {};
    clubEvents.forEach((event) => {
      if (!map[event.date]) map[event.date] = [];
      map[event.date].push(event);
    });
    return map;
  }, [clubEvents]);

  const selectedDayEvents = useMemo(
    () => (itemsByDate[selectedISO] || []).slice().sort((a, b) => sortByDateThenTime(a, b)),
    [itemsByDate, selectedISO]
  );

  const upcomingEvents = useMemo(
    () => clubEvents.filter((e) => e.date >= today).sort((a, b) => sortByDateThenTime(a, b)).slice(0, 6),
    [clubEvents, today]
  );

  const closeModal = () => setModalMode(null);

  const handleCreate = (values) => {
    dispatch({ type: 'ADD_EVENT', event: { ...values, clubId: club.id, createdBy: currentUser.id } });
    pushToast('Event added to the club calendar.');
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

  return (
    <div>
      <div className="page-header">
        <h2 style={{ fontSize: '1.1em', margin: 0 }}>Club calendar</h2>
        {canManage && (
          <button type="button" className="primary small" onClick={() => setModalMode({ mode: 'add', date: selectedISO })}>
            <Plus size={15} aria-hidden="true" /> Add event
          </button>
        )}
      </div>

      <div className="grid cols-2">
        <CalendarGrid
          monthISO={monthISO}
          onPrevMonth={() => setMonthISO(shiftMonth(monthISO, -1))}
          onNextMonth={() => setMonthISO(shiftMonth(monthISO, 1))}
          itemsByDate={itemsByDate}
          selectedISO={selectedISO}
          onSelectDate={setSelectedISO}
        />

        <div>
          <h3 style={{ fontSize: '1em' }}>{formatFullDate(selectedISO)}</h3>
          {selectedDayEvents.length === 0 ? (
            <EmptyState title="Nothing scheduled" />
          ) : (
            <ul style={{ listStyle: 'none', margin: '0 0 1.5em', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
              {selectedDayEvents.map((event) => (
                <li key={event.id} className="card day-agenda-item">
                  <div>
                    <strong>{event.title}</strong>
                    <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.85em' }}>
                      {formatTimeRange(event.startTime, event.endTime)}{event.location ? ` · ${event.location}` : ''}
                    </p>
                    {event.description && <p style={{ margin: '0.3em 0 0', fontSize: '0.88em' }}>{event.description}</p>}
                  </div>
                  {canManage && (
                    <div style={{ display: 'flex', gap: '0.3em' }}>
                      <button type="button" className="ghost icon-btn small" aria-label={`Edit ${event.title}`} onClick={() => setModalMode({ mode: 'edit', event })}>
                        <Pencil size={14} aria-hidden="true" />
                      </button>
                      <button type="button" className="danger icon-btn small" aria-label={`Delete ${event.title}`} onClick={() => handleDelete(event.id)}>
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <h3 style={{ fontSize: '1em' }}>Coming up</h3>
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

      {modalMode && (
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
