import { Link } from 'react-router-dom';
import Button from '../components/common/Button';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="mp-card max-w-md p-8 text-center">
        <p className="font-data text-xs font-bold uppercase tracking-widest text-gold-dark">404</p>
        <h1 className="mt-2 font-serif text-2xl font-bold text-brown-espresso">Page Not Found</h1>
        <p className="mt-2 text-sm text-muted">
          The page you requested could not be found in this workspace.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/">
            <Button variant="outline">Landing Page</Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="primary">Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
