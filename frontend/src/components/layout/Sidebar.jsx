import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  Briefcase,
  Megaphone,
  CheckSquare,
  Bell,
  ShieldCheck,
  Sparkles,
  Gem,
  X,
} from 'lucide-react';
import { ROLES, ROLE_LABELS } from '../../utils/constants';
import { useAuth } from '../../hooks/useAuth';
import { useSocket } from '../../hooks/useSocket';

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const { unreadCount } = useSocket();

  const navItems = [
    {
      label: 'Dashboard',
      to: '/dashboard',
      icon: LayoutDashboard,
      roles: [ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP, ROLES.MARKETING_MANAGER],
    },
    {
      label: 'Companies',
      to: '/companies',
      icon: Building2,
      roles: [ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP, ROLES.MARKETING_MANAGER],
    },
    {
      label: 'Contacts',
      to: '/contacts',
      icon: Users,
      roles: [ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP, ROLES.MARKETING_MANAGER],
    },
    {
      label: 'Leads Pipeline',
      to: '/leads',
      icon: Briefcase,
      roles: [ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP],
    },
    {
      label: 'Campaigns',
      to: '/campaigns',
      icon: Megaphone,
      roles: [ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP, ROLES.MARKETING_MANAGER],
    },
    {
      label: 'Follow-Up Tasks',
      to: '/tasks',
      icon: CheckSquare,
      roles: [ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP],
    },
    {
      label: 'Notifications',
      to: '/notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
      roles: [ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP, ROLES.MARKETING_MANAGER],
    },
    {
      label: 'Team & Roles',
      to: '/users',
      icon: ShieldCheck,
      roles: [ROLES.ADMIN, ROLES.SALES_MANAGER],
    },
  ];

  const visibleItems = navItems.filter((item) => item.roles.includes(user?.role));

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-brown-espresso/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gold-light/60 bg-cream/95 transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-gold-light/60 px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brown-espresso text-gold">
              <Gem className="h-5 w-5" />
            </div>
            <div>
              <p className="font-serif text-lg font-bold leading-none text-brown-espresso">
                MarketPulse
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted">
                Jewellery ERP Suite
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-brown lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brown-espresso text-canvas shadow-soft'
                      : 'text-brown hover:bg-white/70 hover:text-brown-espresso'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-gold" />
                  {item.label}
                </span>
                {item.badge && (
                  <span className="rounded-full bg-gold px-2 py-0.5 font-data text-[11px] font-semibold text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          <div className="pt-4 mt-4 border-t border-gold-light/60">
            <Link
              to="/demo"
              onClick={onClose}
              className="flex items-center gap-3 rounded-xl border border-gold/40 bg-white/80 px-3.5 py-2.5 text-xs font-semibold text-brown-espresso hover:bg-white transition"
            >
              <Sparkles className="h-4 w-4 text-gold" />
              Open Demo ERP Site
            </Link>
          </div>
        </nav>

        <div className="border-t border-gold-light/60 px-4 py-3.5">
          <p className="truncate text-sm font-semibold text-brown-espresso">{user?.name}</p>
          <p className="text-xs text-muted">{ROLE_LABELS[user?.role] || user?.role}</p>
        </div>
      </aside>
    </>
  );
}
