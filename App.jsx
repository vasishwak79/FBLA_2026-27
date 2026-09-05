import React, { useState, useCallback, useMemo } from 'react';
import { Menu, X } from 'lucide-react';
import Nav from './components/Nav.jsx';
import Dashboard from './components/Dashboard.jsx';
import CalendarView from './components/CalendarView.jsx';
import RequestsView from './components/RequestsView.jsx';
import TasksView from './components/TasksView.jsx';
import ResourcesView from './components/ResourcesView.jsx';
import AboutView from './components/AboutView.jsx';
import ToastRegion from './components/ToastRegion.jsx';
import { initialResources, initialBookings, initialTasks } from './data/initialData.js';

let idCounter = 1000;
export function nextId(prefix) {
  idCounter += 1;
  return `${prefix}${idCounter}`;
}

export default function App() {
  const [view, setView] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [resources, setResources] = useState(initialResources);
  const [bookings, setBookings] = useState(initialBookings);
  const [tasks, setTasks] = useState(initialTasks);
  const [toasts, setToasts] = useState([]);

  const pushToast = useCallback((message) => {
    const id = nextId('toast');
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const addBooking = useCallback((booking) => {
    setBookings((prev) => [...prev, { ...booking, id: nextId('b'), status: 'pending' }]);
    pushToast('Booking request submitted.');
  }, [pushToast]);

  const updateBooking = useCallback((id, changes) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...changes } : b)));
  }, []);

  const setBookingStatus = useCallback((id, status) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    const labels = { approved: 'Approved', declined: 'Declined', completed: 'Marked complete', pending: 'Moved to pending' };
    pushToast(`${labels[status] || 'Updated'}.`);
  }, [pushToast]);

  const deleteBooking = useCallback((id) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
    pushToast('Booking removed.');
  }, [pushToast]);

  const addTask = useCallback((task) => {
    setTasks((prev) => [...prev, { ...task, id: nextId('t'), done: false }]);
    pushToast('Task added.');
  }, [pushToast]);

  const toggleTask = useCallback((id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    pushToast('Task deleted.');
  }, [pushToast]);

  const addResource = useCallback((resource) => {
    setResources((prev) => [...prev, { ...resource, id: nextId('r') }]);
    pushToast('Resource added.');
  }, [pushToast]);

  const updateResource = useCallback((id, changes) => {
    setResources((prev) => prev.map((r) => (r.id === id ? { ...r, ...changes } : r)));
    pushToast('Resource updated.');
  }, [pushToast]);

  const deleteResource = useCallback((id) => {
    setResources((prev) => prev.filter((r) => r.id !== id));
    setBookings((prev) => prev.filter((b) => b.resourceId !== id));
    pushToast('Resource removed.');
  }, [pushToast]);

  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === 'pending').length,
    [bookings]
  );
  const openTaskCount = useMemo(() => tasks.filter((t) => !t.done).length, [tasks]);

  const goTo = (nextView) => {
    setView(nextView);
    setMobileNavOpen(false);
  };

  const sharedProps = {
    resources, bookings, tasks,
    addBooking, updateBooking, setBookingStatus, deleteBooking,
    addTask, toggleTask, deleteTask,
    addResource, updateResource, deleteResource,
    pushToast, goTo,
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <div className="mobile-topbar">
        <span className="brand-mark">Fairview Resource Hub</span>
        <button onClick={() => setMobileNavOpen((v) => !v)} aria-expanded={mobileNavOpen} aria-controls="primary-nav">
          {mobileNavOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          <span className="sr-only">Toggle navigation menu</span>
        </button>
      </div>

      <Nav
        id="primary-nav"
        currentView={view}
        onNavigate={goTo}
        pendingCount={pendingCount}
        openTaskCount={openTaskCount}
        className={mobileNavOpen ? 'is-open' : ''}
      />

      <main className="main" id="main-content" tabIndex={-1}>
        {view === 'dashboard' && <Dashboard {...sharedProps} />}
        {view === 'calendar' && <CalendarView {...sharedProps} />}
        {view === 'requests' && <RequestsView {...sharedProps} />}
        {view === 'tasks' && <TasksView {...sharedProps} />}
        {view === 'resources' && <ResourcesView {...sharedProps} />}
        {view === 'about' && <AboutView />}
      </main>

      <ToastRegion toasts={toasts} />
    </div>
  );
}
