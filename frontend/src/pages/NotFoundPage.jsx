import { Link } from 'react-router-dom';
import { Card } from '../components/common/Card';

export function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)' }}>
      <div style={{ width: '100%', maxWidth: '460px' }}>
        <Card>
          <div style={{ textAlign: 'center', padding: 'var(--space-4) 0' }}>
            <h1 style={{ margin: '0 0 8px', fontSize: 'var(--text-2xl)' }}>404 — Page Not Found</h1>
            <p style={{ margin: '0 0 var(--space-6)', color: 'var(--text-secondary)' }}>
              The requested MarketPulse page does not exist or has not been implemented in this phase.
            </p>
            <Link to="/dashboard" className="mp-btn mp-btn--primary mp-btn--md">
              Go to Dashboard
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
