import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Card } from '../components/common/Card';

export function UnauthorizedPage() {
  return (
    <div style={{ maxWidth: '520px', margin: 'var(--space-12) auto' }}>
      <Card>
        <div style={{ textAlign: 'center', padding: 'var(--space-4) 0' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--status-error-bg)',
              color: 'var(--status-error-text)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 'var(--space-4)',
            }}
          >
            <ShieldAlert size={28} aria-hidden="true" />
          </div>
          <h1 style={{ margin: '0 0 8px', fontSize: 'var(--text-xl)' }}>403 — Access Restricted</h1>
          <p style={{ margin: '0 0 var(--space-6)', color: 'var(--text-secondary)' }}>
            Your current role does not have permission to view this page.
          </p>
          <Link to="/dashboard" className="mp-btn mp-btn--primary mp-btn--md">
            Return to Dashboard
          </Link>
        </div>
      </Card>
    </div>
  );
}
