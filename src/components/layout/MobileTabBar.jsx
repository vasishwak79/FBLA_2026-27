import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useNavSections, NavItem } from './Sidebar.jsx';

const QUICK_TAB_COUNT = 4;

/**
 * Phones only (hidden on wider screens by CSS): a floating bar with the first
 * few destinations and a "More" button that opens the full slide-out menu.
 */
export default function MobileTabBar({ menuOpen, onOpenMenu }) {
  const { pathname } = useLocation();
  const items = useNavSections().flatMap((section) => section.items);
  const quick = items.slice(0, QUICK_TAB_COUNT);
  // Anything counted in the menu shows as a dot on "More".
  const moreWaiting = items.slice(QUICK_TAB_COUNT).some((item) => item.badge > 0);

  return (
    <nav className="tab-bar" aria-label="Quick links">
      <ul>
        {quick.map((item) => (
          <li key={item.to}><NavItem item={item} pathname={pathname} className="tab-link" /></li>
        ))}
        <li>
          <button
            type="button"
            className="tab-link"
            aria-controls="app-sidebar"
            aria-expanded={menuOpen}
            onClick={onOpenMenu}
          >
            <Menu size={18} aria-hidden="true" />
            <span className="nav-label">More</span>
            {moreWaiting && <span className="tab-dot"><span className="sr-only">, items waiting</span></span>}
          </button>
        </li>
      </ul>
    </nav>
  );
}
