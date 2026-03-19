import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useRef } from 'react';

interface RoleGuardProps {
  /** One or more roles allowed to access this route */
  allowedRoles: UserRole[];
  children: React.ReactNode;
  /** Where to redirect when the user has the wrong role (default: /access-denied) */
  fallbackPath?: string;
}

/**
 * Restricts a route to users with specific role(s).
 * Must be used inside a ProtectedRoute (assumes user is authenticated).
 * Redirects users with incorrect roles to access denied page.
 */
const RoleGuard = ({ allowedRoles, children, fallbackPath = '/access-denied' }: RoleGuardProps) => {
  const { user, isInitializing } = useAuth();
  const { toast } = useToast();
  const toastShownRef = useRef(false);

  useEffect(() => {
    if (!isInitializing && user && !allowedRoles.includes(user.role) && !toastShownRef.current) {
      toastShownRef.current = true;
      toast({
        title: 'Access Denied',
        description: `This page requires ${allowedRoles.join(' or ')} role.`,
        variant: 'destructive',
      });
    }
  }, [isInitializing, user, allowedRoles, toast]);

  if (isInitializing) {
    return null;
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
};

export default RoleGuard;
