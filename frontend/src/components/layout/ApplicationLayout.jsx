import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';

const SIDEBAR_STORAGE_KEY = 'mp_sidebar_collapsed';

export function ApplicationLayout() {
  const { user } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors in restricted environments
      }
      return next;
    });
  };

  return (
    <div className="mp-shell">
      <a href="#main-content" className="mp-skip-link">
        Skip to main content
      </a>

      <Sidebar
        userRole={user?.role}
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      <div
        className={`mp-shell__body ${isCollapsed ? 'mp-shell__body--collapsed' : ''}`.trim()}
      >
        <TopNavbar onOpenMobileMenu={() => setIsMobileOpen(true)} />

        <main id="main-content" className="mp-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
