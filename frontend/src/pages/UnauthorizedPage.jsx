import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import Button from '../components/common/Button';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="mp-card max-w-md p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cream text-brown-espresso">
          <ShieldAlert className="h-6 w-6 text-gold-dark" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-brown-espresso">Access Restricted</h1>
        <p className="mt-2 text-sm text-muted">
          Your current user role does not have permission to open this workspace module.
        </p>
        <div className="mt-6">
          <Link to="/dashboard">
            <Button variant="primary">Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
