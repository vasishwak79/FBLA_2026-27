import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FolderPlus, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useTerms } from '../../hooks/useTerms.js';
import { useVisibleTeams } from '../../hooks/useVisibleTeams.js';
import { getTeamMemberships } from '../../utils/permissions.js';
import { TASK_STATUSES, canWorkOnTask, getTaskNeeds, taskStatusLabel, tasksInColumn } from '../../utils/tasks.js';
import Modal from '../common/Modal.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ProjectStrip from '../tasks/ProjectStrip.jsx';
import TaskCard from '../tasks/TaskCard.jsx';
import TaskDetail from '../tasks/TaskDetail.jsx';
import TaskForm from '../../forms/TaskForm.jsx';
import ProjectForm from '../../forms/ProjectForm.jsx';
import ResourceRequestForm from '../../forms/ResourceRequestForm.jsx';
import RoomBookingForm from '../../forms/RoomBookingForm.jsx';

/**
 * The team's task board. Managers and leads create, assign, and edit tasks and
 * projects; members move their own tasks and comment on any. The open task is
 * in the address (&task=…), so notifications and the planner can link to it.
 */
export default function TeamTasksTab({ team, canManage }) {
  const { state, dispatch, currentUser, usersById, pushToast } = useApp();
  const terms = useTerms();
  const visibleTeams = useVisibleTeams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [projectId, setProjectId] = useState(null);
  const [onlyMine, setOnlyMine] = useState(false);
  const [draggingId, setDraggingId] = useState(null);
  const [overStatus, setOverStatus] = useState(null);
  // What the dialog shows: { mode: 'task-form' | 'project-form' | 'resource' | 'room', project? }, or the open task when null.
  const [dialog, setDialog] = useState(null);
  const focusAfterMove = useRef(null);

  const tasks = useMemo(() => state.tasks.filter((t) => t.teamId === team.id), [state.tasks, team.id]);
  const projects = useMemo(() => state.projects.filter((p) => p.teamId === team.id), [state.projects, team.id]);
  const members = useMemo(
    () => getTeamMemberships(state.memberships, team.id).map((m) => usersById[m.userId]).filter(Boolean)
      .sort((a, b) => a.name.localeCompare(b.name)),
    [state.memberships, team.id, usersById]
  );
  const rooms = useMemo(() => state.rooms.filter((r) => r.companyId === team.companyId), [state.rooms, team.companyId]);

  const shown = tasks.filter((t) => (!projectId || t.projectId === projectId) && (!onlyMine || t.assigneeId === currentUser.id));
  const openTaskId = searchParams.get('task');
  const openTask = tasks.find((t) => t.id === openTaskId);

  // Moving a card puts it in another column, which would drop keyboard focus;
  // this follows it there (or back to it, once its dialog closes).
  useEffect(() => {
    if (!focusAfterMove.current) return;
    document.getElementById(focusAfterMove.current)?.focus();
    focusAfterMove.current = null;
  });

  const showTask = (id) => {
    if (!id && openTask) focusAfterMove.current = `task-open-${openTask.id}`;
    setDialog(null);
    setSearchParams(id ? { tab: 'tasks', task: id } : { tab: 'tasks' });
  };
  const backToTask = () => setDialog(null);

  const moveTask = (task, status) => {
    if (task.status === status) return;
    dispatch({ type: 'MOVE_TASK', taskId: task.id, status, by: currentUser.id });
    pushToast(`Moved “${task.title}” to ${taskStatusLabel(status)}.`);
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    const task = tasks.find((t) => t.id === draggingId);
    setDraggingId(null);
    setOverStatus(null);
    if (task && canWorkOnTask(task, currentUser, canManage)) moveTask(task, status);
  };

  const saveTask = (values) => {
    if (openTask) {
      dispatch({ type: 'UPDATE_TASK', taskId: openTask.id, patch: values, by: currentUser.id });
      pushToast('Task updated.');
    } else {
      dispatch({ type: 'ADD_TASK', task: { ...values, teamId: team.id }, by: currentUser.id });
      pushToast('Task added to To do.');
      // Make sure the new card isn't hidden by the current filters.
      if (projectId && values.projectId !== projectId) setProjectId(null);
      if (onlyMine && values.assigneeId !== currentUser.id) setOnlyMine(false);
    }
    setDialog(null);
  };

  const deleteTask = () => {
    if (!window.confirm(`Delete “${openTask.title}”? Its checklist and comments go with it. Requests made for it stay.`)) return;
    dispatch({ type: 'DELETE_TASK', taskId: openTask.id });
    pushToast('Task deleted.');
    showTask(null);
  };

  const saveProject = (values) => {
    if (dialog.project) {
      dispatch({ type: 'UPDATE_PROJECT', projectId: dialog.project.id, patch: values });
      pushToast('Project updated.');
    } else {
      dispatch({ type: 'ADD_PROJECT', project: { ...values, teamId: team.id, createdBy: currentUser.id } });
      pushToast('Project created.');
    }
    setDialog(null);
  };

  const deleteProject = (project) => {
    if (!window.confirm(`Delete the project “${project.name}”? Its tasks stay on the board.`)) return;
    dispatch({ type: 'DELETE_PROJECT', projectId: project.id });
    pushToast('Project deleted.');
    setProjectId(null);
  };

  // Requests made from a task go through the usual approvals; the task just remembers them.
  const requestResource = (values) => {
    dispatch({
      type: 'SUBMIT_RESOURCE_REQUEST', companyId: team.companyId, teamId: team.id, requestedBy: currentUser.id, taskId: openTask.id, ...values,
    });
    pushToast(`Request sent to your ${terms.leader}.`);
    backToTask();
  };
  const requestRoom = (values) => {
    dispatch({ type: 'SUBMIT_ROOM_BOOKING', companyId: team.companyId, requestedBy: currentUser.id, taskId: openTask.id, ...values });
    pushToast(`Room request sent to your ${terms.admin}.`);
    backToTask();
  };

  const mineCount = tasks.filter((t) => t.assigneeId === currentUser.id && t.status !== 'done').length;

  return (
    <div>
      <div className="page-header task-header">
        <h2 style={{ fontSize: '1.1em', margin: 0 }}>Tasks</h2>
        <div className="page-actions">
          <button type="button" className="ghost small task-filter" aria-pressed={onlyMine} onClick={() => setOnlyMine((v) => !v)}>
            Only mine ({mineCount} open)
          </button>
          {canManage && (
            <>
              <button type="button" className="ghost small" onClick={() => setDialog({ mode: 'project-form' })}>
                <FolderPlus size={15} aria-hidden="true" /> New project
              </button>
              <button type="button" className="primary small" onClick={() => setDialog({ mode: 'task-form' })}>
                <Plus size={15} aria-hidden="true" /> New task
              </button>
            </>
          )}
        </div>
      </div>

      {openTaskId && !openTask && (
        <p className="card task-gone" role="status">
          That task isn’t on this board anymore. It may have been deleted.
        </p>
      )}

      <ProjectStrip
        projects={projects}
        tasks={tasks}
        selectedId={projectId}
        onSelect={setProjectId}
        canManage={canManage}
        onEdit={(project) => setDialog({ mode: 'project-form', project })}
        onDelete={deleteProject}
      />

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          description={canManage
            ? 'Add the first one, then drag it across the board as the work moves along.'
            : `Your ${terms.leader} or a ${terms.lead} adds tasks here. Ones assigned to you also show up in your planner.`}
        />
      ) : (
        <div className="task-board">
          {TASK_STATUSES.map((column) => {
            const columnTasks = tasksInColumn(shown, column.key);
            return (
              <section
                key={column.key}
                className={`task-column${overStatus === column.key ? ' is-over' : ''}`}
                aria-labelledby={`column-${column.key}`}
                onDragOver={(e) => {
                  if (!draggingId) return; // something else is being dragged, like text or a file
                  e.preventDefault();
                  setOverStatus(column.key);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setOverStatus(null);
                }}
                onDrop={(e) => handleDrop(e, column.key)}
              >
                <h3 id={`column-${column.key}`}>
                  {column.label} <span className="task-column-count">{columnTasks.length}<span className="sr-only"> {columnTasks.length === 1 ? 'task' : 'tasks'}</span></span>
                </h3>
                {columnTasks.length === 0 ? (
                  <p className="task-column-empty">Nothing here</p>
                ) : (
                  <ul className="stack-list">
                    {columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        project={projectId ? null : projects.find((p) => p.id === task.projectId)}
                        assignee={usersById[task.assigneeId]}
                        needs={getTaskNeeds(state, task)}
                        canMove={canWorkOnTask(task, currentUser, canManage)}
                        isDragging={draggingId === task.id}
                        onOpen={() => showTask(task.id)}
                        onMove={(status) => {
                          focusAfterMove.current = `task-move-${task.id}`;
                          moveTask(task, status);
                        }}
                        onDragStart={() => setDraggingId(task.id)}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setOverStatus(null);
                        }}
                      />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      {!dialog && openTask && (
        <Modal key="task" title={openTask.title} onClose={() => showTask(null)}>
          <TaskDetail
            task={openTask}
            project={projects.find((p) => p.id === openTask.projectId)}
            canWork={canWorkOnTask(openTask, currentUser, canManage)}
            canManage={canManage}
            canBookRoom={canManage && rooms.length > 0}
            onMove={(status) => moveTask(openTask, status)}
            onEdit={() => setDialog({ mode: 'task-form' })}
            onDelete={deleteTask}
            onRequestResource={() => setDialog({ mode: 'resource' })}
            onBookRoom={() => setDialog({ mode: 'room' })}
          />
        </Modal>
      )}

      {dialog?.mode === 'task-form' && (
        <Modal key="task-form" title={openTask ? 'Edit task' : 'New task'} onClose={backToTask}>
          <TaskForm
            initialValues={openTask || { projectId }}
            projects={projects}
            members={members}
            currentUserId={currentUser.id}
            onSubmit={saveTask}
            onCancel={backToTask}
          />
        </Modal>
      )}

      {dialog?.mode === 'project-form' && (
        <Modal key="project-form" title={dialog.project ? 'Edit project' : 'New project'} onClose={backToTask}>
          <ProjectForm initialValues={dialog.project} onSubmit={saveProject} onCancel={backToTask} />
        </Modal>
      )}

      {dialog?.mode === 'resource' && openTask && (
        <Modal key="resource" title={`Request equipment for “${openTask.title}”`} onClose={backToTask}>
          <ResourceRequestForm initialValues={{ reason: `For the task “${openTask.title}”.` }} onSubmit={requestResource} onCancel={backToTask} />
        </Modal>
      )}

      {dialog?.mode === 'room' && openTask && (
        <Modal key="room" title={`Request a room for “${openTask.title}”`} onClose={backToTask}>
          <RoomBookingForm
            terms={terms}
            rooms={rooms}
            manageableTeams={[team]}
            bookings={state.roomBookings}
            visibleTeams={visibleTeams}
            initialValues={{ purpose: openTask.title }}
            onSubmit={requestRoom}
            onCancel={backToTask}
          />
        </Modal>
      )}
    </div>
  );
}
