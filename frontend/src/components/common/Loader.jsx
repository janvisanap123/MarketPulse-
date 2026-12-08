import { Loader2 } from 'lucide-react';

export function PageLoader({ message = 'Loading MarketPulse workspace...' }) {
  return (
    <div className="mp-page-loader" role="status" aria-live="polite">
      <Loader2 size={28} className="mp-spinner" style={{ color: 'var(--color-primary-600)' }} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
