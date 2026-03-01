import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';

interface RoleGuardProps {
  /** One or more roles allowed to access this route */
  allowedRoles: UserRole[];
  children: React.ReactNode;
  /** Where to redirect when the user has the wrong role (default: /Home) */
  fallbackPath?: string;
}

/**
 * Restricts a route to users with specific role(s).
 * Must be used inside a ProtectedRoute (assumes user is authenticated).
 * Redirects users with incorrect roles to a fallback page.
 */
const RoleGuard = ({ allowedRoles, children, fallbackPath = '/Home' }: RoleGuardProps) => {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return null;
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
};

export default RoleGuard;
