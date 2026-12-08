import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, KeyRound, ShieldAlert, ShieldCheck, UserCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/common/Card';
import { RoleBadge, StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { ROLE_LABELS, ROLE_SCOPE_DESCRIPTIONS, USER_ROLES } from '../utils/constants';
import { userService } from '../services/userService';
import { extractApiError } from '../services/api';

const RBAC_TEST_SCOPES = [
  {
    key: 'admin',
    label: 'Admin Endpoint',
    endpoint: 'GET /api/rbac-test/admin',
    allowed: [USER_ROLES.ADMIN],
  },
  {
    key: 'sales-management',
    label: 'Sales Management Endpoint',
    endpoint: 'GET /api/rbac-test/sales-management',
    allowed: [USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER],
  },
  {
    key: 'sales-workspace',
    label: 'Sales Workspace Endpoint',
    endpoint: 'GET /api/rbac-test/sales-workspace',
    allowed: [USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_REPRESENTATIVE],
  },
  {
    key: 'marketing',
    label: 'Marketing Endpoint',
    endpoint: 'GET /api/rbac-test/marketing',
    allowed: [USER_ROLES.ADMIN, USER_ROLES.MARKETING_MANAGER],
  },
];

export function DashboardPage() {
  const { user } = useAuth();
  const [checkResults, setCheckResults] = useState({});
  const [activeCheck, setActiveCheck] = useState('');

  const handleTestScope = async (scopeKey) => {
    setActiveCheck(scopeKey);
    try {
      const res = await userService.verifyRoleEndpoint(scopeKey);
      setCheckResults((prev) => ({
        ...prev,
        [scopeKey]: { ok: true, status: 200, message: res.message },
      }));
    } catch (error) {
      const parsed = extractApiError(error, 'Access denied');
      setCheckResults((prev) => ({
        ...prev,
        [scopeKey]: { ok: false, status: parsed.status || 403, message: parsed.message },
      }));
    } finally {
      setActiveCheck('');
    }
  };

  const canManageUsers =
    user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.SALES_MANAGER;

  return (
    <div>
      <PageHeader
        title="Workspace Foundation"
        subtitle={`Signed in as ${user?.name} · ${ROLE_LABELS[user?.role] || user?.role}`}
        actions={
          <>
            <Link to="/profile" className="mp-btn mp-btn--secondary mp-btn--md">
              <UserCircle size={16} aria-hidden="true" />
              <span>My Profile</span>
            </Link>
            {canManageUsers && (
              <Link to="/users" className="mp-btn mp-btn--primary mp-btn--md">
                <ShieldCheck size={16} aria-hidden="true" />
                <span>User Management</span>
              </Link>
            )}
          </>
        }
      />

      <Alert variant="info" className="mp-mb-6">
        <strong>Phase 3 Core Business Modules Active:</strong> Companies, Contacts, Leads,
        Demonstration ERP Website Activity Tracking, Backend Buying Intent Scoring Engine, and
        Marketing Campaigns are active. Analytics charts and Tasks/Socket.IO notifications are
        scheduled for Phase 4.
      </Alert>

      <div className="mp-grid-2" style={{ marginTop: 'var(--space-6)' }}>
        <Card
          title="Authenticated Session"
          subtitle="Verified via GET /api/auth/me using HTTP-only JWT cookie"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                Account Holder
              </span>
              <strong>{user?.name}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                Email Address
              </span>
              <span>{user?.email}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                Assigned Role
              </span>
              <RoleBadge role={user?.role} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                Account Status
              </span>
              <StatusBadge variant={user?.isActive ? 'success' : 'neutral'}>
                {user?.isActive ? 'Active' : 'Inactive'}
              </StatusBadge>
            </div>

            <div
              style={{
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface-subtle)',
                fontSize: 'var(--text-sm)',
                color: 'var(--text-secondary)',
              }}
            >
              <strong>Permission Scope:</strong>{' '}
              {ROLE_SCOPE_DESCRIPTIONS[user?.role] || 'Standard authenticated user access'}
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <Link to="/profile" className="mp-btn mp-btn--secondary mp-btn--sm">
                Update Profile
              </Link>
              <Link to="/change-password" className="mp-btn mp-btn--secondary mp-btn--sm">
                <KeyRound size={14} aria-hidden="true" />
                <span>Change Password</span>
              </Link>
            </div>
          </div>
        </Card>

        <Card
          title="Backend RBAC Endpoint Verification"
          subtitle="Verify server-side role enforcement across all 4 permission tiers"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {RBAC_TEST_SCOPES.map((scope) => {
              const result = checkResults[scope.key];
              const isExpectedAllowed = scope.allowed.includes(user?.role);

              return (
                <div
                  key={scope.key}
                  style={{
                    padding: 'var(--space-3)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 'var(--space-2)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                        {scope.label}
                      </div>
                      <code className="font-mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        {scope.endpoint}
                      </code>
                    </div>

                    <Button
                      variant={isExpectedAllowed ? 'secondary' : 'ghost'}
                      size="sm"
                      isLoading={activeCheck === scope.key}
                      onClick={() => handleTestScope(scope.key)}
                    >
                      Test API
                    </Button>
                  </div>

                  {result && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: 'var(--text-xs)',
                        color: result.ok
                          ? 'var(--status-success-text)'
                          : 'var(--status-error-text)',
                      }}
                    >
                      {result.ok ? (
                        <CheckCircle2 size={14} aria-hidden="true" />
                      ) : (
                        <ShieldAlert size={14} aria-hidden="true" />
                      )}
                      <span>
                        HTTP {result.status}: {result.message}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
