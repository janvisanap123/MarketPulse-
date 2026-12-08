import { Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { PageLoader } from '../components/common/Loader';
import { UnauthorizedPage } from '../pages/UnauthorizedPage';

export function RoleBasedRoute({ allowedRoles = [] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoader message="Checking permissions..." />;
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <UnauthorizedPage />;
  }

  return <Outlet />;
}
