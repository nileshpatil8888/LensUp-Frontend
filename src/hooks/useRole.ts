import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';

/**
 * Hook for role-based access control checks.
 * Provides helpers to determine the current user's role
 * and guard UI elements accordingly.
 */
export const useRole = () => {
  const { user, isAuthenticated } = useAuth();

  const role = user?.role ?? null;

  const isPhotographer = (): boolean => {
    return isAuthenticated && role === UserRole.PHOTOGRAPHER;
  };

  const isClient = (): boolean => {
    return isAuthenticated && role === UserRole.CLIENT;
  };

  const hasRole = (requiredRole: UserRole): boolean => {
    return isAuthenticated && role === requiredRole;
  };

  const hasAnyRole = (...roles: UserRole[]): boolean => {
    return isAuthenticated && role !== null && roles.includes(role);
  };

  return {
    role,
    isPhotographer,
    isClient,
    hasRole,
    hasAnyRole,
    isAuthenticated,
  };
};
