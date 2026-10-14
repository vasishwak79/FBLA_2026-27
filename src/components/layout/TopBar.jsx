import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Settings } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { isSuperAdmin } from '../../utils/permissions.js';
import GlobalSearch from './GlobalSearch.jsx';
import ThemeToggle from '../common/ThemeToggle.jsx';
import Avatar from '../common/Avatar.jsx';

export default function TopBar() {
  const { currentUser, companiesById, logout } = useApp();
  const navigate = useNavigate();
  const company = companiesById[currentUser.companyId];

  const handleLogout = () => {
    logout();
    navigate('/'); // back to the public home page
  };

  return (
    <header className="app-header">
      <span className="brand">
        <span className="brand-mark" aria-hidden="true">CH</span>
        <span className="brand-name">Company Hub</span>
      </span>

      {/* The super admin has no company, so there is nothing for them to search. */}
      {isSuperAdmin(currentUser) ? <span style={{ flex: 1 }} /> : <GlobalSearch />}

      <div className="header-account">
        <ThemeToggle />
        <Link to="/settings" className="header-icon-link" aria-label="Settings" title="Settings">
          <Settings size={16} aria-hidden="true" />
        </Link>
        <div className="header-account-text">
          <div className="header-account-name">{currentUser.name}</div>
          <div className="header-account-role">{company ? company.name : 'Platform owner'}</div>
        </div>
        <Avatar name={currentUser.name} />
        <button type="button" className="ghost icon-btn" onClick={handleLogout} aria-label="Log out" title="Log out">
          <LogOut size={16} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
