import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useSendEmail } from '../hooks/useReminders.js';
import { plannerToReminder, buildSingleReminderEmail, describeEmailResult } from '../utils/reminders.js';
import { todayISO, shiftMonth, formatFullDate, sortByDateThenTime } from '../utils/date.js';
import CalendarGrid from '../components/calendar/CalendarGrid.jsx';
import Modal from '../components/common/Modal.jsx';
import PlannerItemForm from '../forms/PlannerItemForm.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function PersonalPlannerPage() {
  const { state, dispatch, currentUser, pushToast } = useApp();
  const sendEmail = useSendEmail();
  const today = todayISO();
  const [monthISO, setMonthISO] = useState(today);
  const [selectedISO, setSelectedISO] = useState(today);
  const [modalMode, setModalMode] = useState(null); // null | 'add' | item-to-edit
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);

  const myItems = useMemo(
    () => state.plannerItems.filter((p) => p.userId === currentUser.id),
    [state.plannerItems, currentUser.id]
  );

  const itemsByDate = useMemo(() => {
    const map = {};
    myItems.forEach((item) => {
      if (!map[item.date]) map[item.date] = [];
      map[item.date].push(item);
    });
    return map;
  }, [myItems]);

  const selectedDayItems = useMemo(
    () => (itemsByDate[selectedISO] || []).slice().sort((a, b) => sortByDateThenTime(a, b, 'date', 'time')),
    [itemsByDate, selectedISO]
  );

  const upcomingItems = useMemo(
    () => myItems.filter((p) => !p.done && p.date >= today).sort((a, b) => sortByDateThenTime(a, b, 'date', 'time')),
    [myItems, today]
  );

  const closeModal = () => setModalMode(null);

  const handleCreate = (values) => {
    dispatch({ type: 'ADD_PLANNER_ITEM', item: { ...values, userId: currentUser.id } });
    pushToast('Planner item added.');
    closeModal();
  };

  const handleUpdate = (itemId, values) => {
    dispatch({ type: 'UPDATE_PLANNER_ITEM', itemId, patch: values });
    pushToast('Planner item updated.');
    closeModal();
  };

  const handleDelete = (itemId) => {
    if (!window.confirm('Delete this planner item?')) return;
    dispatch({ type: 'DELETE_PLANNER_ITEM', itemId });
    pushToast('Planner item deleted.');
  };

  const handleEmailReminder = async (item) => {
    const reminder = plannerToReminder(item);
    const result = await sendEmail({ ...buildSingleReminderEmail(currentUser, reminder), refKeys: [reminder.key] });
    pushToast(describeEmailResult(result));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Planner</h1>
          <p className="subtitle">
            Your personal to-dos and reminders — not tied to any team, visible only to you.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="primary"
            onClick={() => setModalMode({ mode: 'add', date: selectedISO })}
          >
            <Plus size={16} aria-hidden="true" /> Add item
          </button>
        </div>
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
          <h2 style={{ fontSize: '1.05em' }}>{formatFullDate(selectedISO)}</h2>
          {selectedDayItems.length === 0 ? (
            <EmptyState title="Nothing planned" description="Add something for this day." />
          ) : (
            <ul style={{ listStyle: 'none', margin: '0 0 1.5em', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6em' }}>
              {selectedDayItems.map((item) => (
                <li key={item.id} className="card day-agenda-item">
                  <div>
                    <label style={{ display: 'flex', gap: '0.5em', alignItems: 'center', fontWeight: 700, color: item.done ? 'var(--text-faint)' : 'inherit', textDecoration: item.done ? 'line-through' : 'none' }}>
                      <input
                        type="checkbox"
                        style={{ width: 'auto' }}
                        checked={item.done}
                        onChange={() => dispatch({ type: 'TOGGLE_PLANNER_ITEM', itemId: item.id })}
                      />
                      {item.title}
                    </label>
                    {item.time && <p style={{ margin: '0.2em 0 0', color: 'var(--text-muted)', fontSize: '0.85em' }}>{item.time}</p>}
                    {item.notes && <p style={{ margin: '0.2em 0 0', fontSize: '0.85em' }}>{item.notes}</p>}
                  </div>
                  <div style={{ display: 'flex', gap: '0.3em' }}>
                    <button type="button" className="ghost icon-btn small" aria-label={`Email me a reminder for ${item.title}`} title="Email me a reminder" onClick={() => handleEmailReminder(item)}>
                      <Mail size={14} aria-hidden="true" />
                    </button>
                    <button type="button" className="ghost icon-btn small" aria-label={`Edit ${item.title}`} onClick={() => setModalMode({ mode: 'edit', item })}>
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    <button type="button" className="danger icon-btn small" aria-label={`Delete ${item.title}`} onClick={() => handleDelete(item.id)}>
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.05em' }}>Upcoming</h2>
            <button type="button" className="ghost small" onClick={() => setShowAllUpcoming((v) => !v)}>
              {showAllUpcoming ? 'Show less' : 'Show all'}
            </button>
          </div>
          {upcomingItems.length === 0 ? (
            <EmptyState title="You're all caught up" />
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.4em' }}>
              {(showAllUpcoming ? upcomingItems : upcomingItems.slice(0, 5)).map((item) => (
                <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4em 0', borderBottom: '1px solid var(--border)' }}>
                  <span>{item.title}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85em' }}>{item.date}{item.time ? ` · ${item.time}` : ''}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {modalMode && (
        <Modal title={modalMode.mode === 'edit' ? 'Edit planner item' : 'Add planner item'} onClose={closeModal}>
          <PlannerItemForm
            initialValues={modalMode.mode === 'edit' ? modalMode.item : { date: modalMode.date }}
            onSubmit={(values) => (modalMode.mode === 'edit' ? handleUpdate(modalMode.item.id, values) : handleCreate(values))}
            onCancel={closeModal}
          />
        </Modal>
      )}
    </div>
  );
}
