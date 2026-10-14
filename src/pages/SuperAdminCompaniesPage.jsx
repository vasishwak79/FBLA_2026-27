import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import Modal from '../components/common/Modal.jsx';
import AddCompanyForm from '../forms/AddCompanyForm.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function SuperAdminCompaniesPage() {
  const { state, dispatch, pushToast } = useApp();
  const [showAdd, setShowAdd] = useState(false);

  const rows = useMemo(() => state.companies.map((c) => {
    const admin = state.users.find((u) => u.companyId === c.id && u.role === 'company_admin');
    const employeeCount = state.users.filter((u) => u.companyId === c.id && u.status === 'approved').length;
    const teamCount = state.teams.filter((t) => t.companyId === c.id).length;
    return { ...c, admin, employeeCount, teamCount };
  }), [state.companies, state.users, state.teams]);

  const handleAdd = ({ company, admin }) => {
    dispatch({ type: 'ADD_COMPANY', company, admin });
    pushToast(`${company.name} added.`);
    setShowAdd(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Companies</h1>
          <p className="subtitle">Every organization on Company Hub. You see who runs each one, not their internal data.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} aria-hidden="true" /> Add company
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No companies yet" description="Add one directly, or wait for a company registration request." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Company</th><th>Admin</th><th>Employees</th><th>Teams</th><th>Created</th></tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.name}</strong>
                    <p style={{ margin: '0.15em 0 0', fontSize: '0.85em', color: 'var(--text-muted)' }}>{c.tagline}</p>
                  </td>
                  <td>{c.admin ? `${c.admin.name} (${c.admin.email})` : '—'}</td>
                  <td>{c.employeeCount}</td>
                  <td>{c.teamCount}</td>
                  <td>{c.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <Modal title="Add a company" onClose={() => setShowAdd(false)}>
          <AddCompanyForm onSubmit={handleAdd} onCancel={() => setShowAdd(false)} />
        </Modal>
      )}
    </div>
  );
}
