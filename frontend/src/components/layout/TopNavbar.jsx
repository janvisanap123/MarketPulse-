import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, KeyRound, LogOut, Menu, UserCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { RoleBadge } from '../common/StatusBadge';
import { getInitials } from '../../utils/badgeMaps';

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/companies': 'Companies',
  '/contacts': 'Contacts',
  '/leads': 'Leads',
  '/campaigns': 'Campaigns',
  '/users': 'User Management',
  '/profile': 'Profile',
  '/change-password': 'Change Password',
};

const getBreadcrumbTitle = (pathname) => {
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
  if (pathname.startsWith('/companies/')) return 'Company Details';
  if (pathname.startsWith('/leads/')) return 'Lead Details';
  if (pathname.startsWith('/campaigns/')) return 'Campaign Details';
  return 'Workspace';
};

export function TopNavbar({ onOpenMobileMenu }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef(null);

  const currentPageLabel = getBreadcrumbTitle(location.pathname);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
      setMenuOpen(false);
    }
  };

  return (
    <header className="mp-topbar">
      <div className="mp-topbar__left">
        <button
          type="button"
          className="mp-topbar__menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} aria-hidden="true" />
        </button>

        <nav className="mp-breadcrumb" aria-label="Breadcrumb">
          <Link to="/dashboard" style={{ color: 'var(--text-muted)' }}>
            MarketPulse
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="mp-breadcrumb__current">{currentPageLabel}</span>
        </nav>
      </div>

      <div className="mp-topbar__right" ref={dropdownRef}>
        <button
          type="button"
          className="mp-user-menu-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
        >
          <span className="mp-avatar" aria-hidden="true">
            {getInitials(user?.name)}
          </span>
          <span className="mp-user-menu-meta">
            <span className="mp-user-menu-name">{user?.name}</span>
            <RoleBadge role={user?.role} />
          </span>
          <ChevronDown size={15} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
        </button>

        {menuOpen && (
          <div className="mp-dropdown" role="menu">
            <div className="mp-dropdown__header">
              <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{user?.name}</div>
              <div className="mp-dropdown__email">{user?.email}</div>
            </div>

            <Link
              to="/profile"
              className="mp-dropdown__item"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
            >
              <UserCircle size={16} aria-hidden="true" />
              <span>My Profile</span>
            </Link>

            <Link
              to="/change-password"
              className="mp-dropdown__item"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
            >
              <KeyRound size={16} aria-hidden="true" />
              <span>Change Password</span>
            </Link>

            <div className="mp-dropdown__divider" />

            <button
              type="button"
              className="mp-dropdown__item mp-dropdown__item--danger"
              role="menuitem"
              disabled={isLoggingOut}
              onClick={handleLogout}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
