import { NavLink } from 'react-router-dom';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  Megaphone,
  ShieldCheck,
  Target,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { USER_ROLES } from '../../utils/constants';

export function Sidebar({
  userRole,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) {
  const canViewUsers =
    userRole === USER_ROLES.ADMIN || userRole === USER_ROLES.SALES_MANAGER;

  const navGroups = [
    {
      title: 'Core Intelligence',
      items: [
        {
          to: '/dashboard',
          label: 'Dashboard',
          icon: LayoutDashboard,
        },
        {
          to: '/companies',
          label: 'Companies',
          icon: Building2,
        },
        {
          to: '/contacts',
          label: 'Contacts',
          icon: Users,
        },
        {
          to: '/leads',
          label: 'Leads',
          icon: Target,
        },
      ],
    },
    {
      title: 'Engagement',
      items: [
        {
          to: '/campaigns',
          label: 'Campaigns',
          icon: Megaphone,
        },
      ],
    },
    {
      title: 'Account & Governance',
      items: [
        ...(canViewUsers
          ? [
              {
                to: '/users',
                label: 'User Management',
                icon: ShieldCheck,
              },
            ]
          : []),
        {
          to: '/profile',
          label: 'Profile',
          icon: UserCircle,
        },
        {
          to: '/change-password',
          label: 'Change Password',
          icon: KeyRound,
        },
      ],
    },
  ];

  const sidebarClasses = [
    'mp-sidebar',
    isCollapsed ? 'mp-sidebar--collapsed' : '',
    isMobileOpen ? 'mp-sidebar--mobile-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      {isMobileOpen && (
        <div
          className="mp-sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={sidebarClasses} aria-label="Primary Navigation">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <NavLink
            to="/dashboard"
            className="mp-sidebar__brand"
            style={{ flex: 1 }}
            onClick={onCloseMobile}
          >
            <BrandLogo size={30} />
            {!isCollapsed && (
              <span className="mp-sidebar__wordmark">MarketPulse</span>
            )}
          </NavLink>

          {isMobileOpen && (
            <button
              type="button"
              className="mp-btn mp-btn--ghost mp-btn--sm"
              style={{ color: 'var(--text-sidebar)', marginRight: '8px' }}
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>

        <nav className="mp-sidebar__nav">
          {navGroups.map((group) => (
            <div key={group.title}>
              {!isCollapsed && (
                <p className="mp-sidebar__group-title">{group.title}</p>
              )}
              <div className="mp-sidebar__list">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onCloseMobile}
                      title={isCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `mp-nav-item ${isActive ? 'mp-nav-item--active' : ''}`.trim()
                      }
                    >
                      <Icon size={18} aria-hidden="true" />
                      {!isCollapsed && <span>{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mp-sidebar__footer">
          <NavLink
            to="/demo"
            target="_blank"
            rel="noopener noreferrer"
            className="mp-nav-item"
            title={isCollapsed ? 'Demo ERP Website' : undefined}
            style={{ marginBottom: '6px' }}
          >
            <ExternalLink size={18} aria-hidden="true" />
            {!isCollapsed && <span>Demo ERP Website</span>}
          </NavLink>

          <button
            type="button"
            className="mp-sidebar__collapse-btn"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight size={18} aria-hidden="true" />
            ) : (
              <>
                <ChevronLeft size={18} aria-hidden="true" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
