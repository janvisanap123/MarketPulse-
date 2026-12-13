import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSocket } from '../../hooks/useSocket';
import { ROLE_LABELS } from '../../utils/constants';

const PAGE_TITLES = {
  '/dashboard': 'Executive Intelligence Dashboard',
  '/companies': 'Jewellery Account Directory',
  '/contacts': 'Key Stakeholders & Contacts',
  '/leads': 'Sales Leads & Deal Pipeline',
  '/campaigns': 'Account-Based Marketing Campaigns',
  '/tasks': 'Follow-Up Tasks & Due Tracking',
  '/notifications': 'Alerts & Activity Notifications',
  '/users': 'Team Access & Role Management',
  '/profile': 'My Account Profile',
  '/change-password': 'Security & Password Update',
};

export default function TopNavbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { unreadCount, connected } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();

  const baseRoute = `/${location.pathname.split('/')[1] || 'dashboard'}`;
  const pageTitle = PAGE_TITLES[baseRoute] || 'MarketPulse Workspace';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gold-light/60 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-brown-espresso hover:bg-cream lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="font-serif text-lg sm:text-xl font-semibold text-brown-espresso">
            {pageTitle}
          </h1>
          <div className="flex items-center gap-2 text-[11px] text-muted">
            <span
              className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-emerald-600' : 'bg-amber-500'}`}
            />
            <span>{connected ? 'Live Intelligence Connected' : 'Connecting real-time feed'}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/notifications"
          aria-label="View notifications"
          className="relative rounded-xl border border-gold-light/70 bg-canvas p-2 text-brown hover:bg-cream transition"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold px-1 font-data text-[10px] font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        <Link
          to="/profile"
          className="hidden sm:flex items-center gap-2 rounded-xl border border-gold-light/70 bg-canvas px-3 py-1.5 text-xs hover:bg-cream transition"
        >
          <UserIcon className="h-3.5 w-3.5 text-gold-dark" />
          <div className="text-left">
            <p className="font-semibold text-brown-espresso leading-tight">{user?.name}</p>
            <p className="text-[10px] text-muted leading-tight">
              {ROLE_LABELS[user?.role] || user?.role}
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gold-light/70 bg-canvas px-3 py-2 text-xs font-medium text-brown hover:bg-cream hover:text-brown-espresso transition"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
