import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { projectProgress } from '../../utils/tasks.js';

/** The team's projects with their progress. Picking one shows only its tasks on the board. */
export default function ProjectStrip({ projects, tasks, selectedId, onSelect, canManage, onEdit, onDelete }) {
  if (projects.length === 0) return null;
  const selected = projects.find((p) => p.id === selectedId);

  return (
    <div className="project-strip">
      <div className="project-list" role="group" aria-label="Show tasks from">
        <button type="button" className="project-chip" aria-pressed={!selected} onClick={() => onSelect(null)}>
          <strong>All tasks</strong>
          <span className="project-chip-count">{tasks.length} on the board</span>
        </button>
        {projects.map((project) => {
          const { done, total, percent } = projectProgress(tasks, project.id);
          return (
            <button
              key={project.id}
              type="button"
              className="project-chip"
              aria-pressed={project.id === selectedId}
              onClick={() => onSelect(project.id === selectedId ? null : project.id)}
            >
              <strong>{project.name}</strong>
              <span className="progress-track" aria-hidden="true"><span style={{ width: `${percent}%` }} /></span>
              <span className="project-chip-count">{total === 0 ? 'No tasks yet' : `${done} of ${total} done`}</span>
            </button>
          );
        })}
      </div>

      {selected && (selected.description || canManage) && (
        <div className="project-detail">
          <p>{selected.description || 'No description yet.'}</p>
          {canManage && (
            <div className="page-actions">
              <button type="button" className="ghost small" onClick={() => onEdit(selected)}>
                <Pencil size={14} aria-hidden="true" /> Edit project
              </button>
              <button type="button" className="danger small" onClick={() => onDelete(selected)}>
                <Trash2 size={14} aria-hidden="true" /> Delete project
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
