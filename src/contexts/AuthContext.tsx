import { createContext, useContext, ReactNode, useState, useEffect, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import { tokenStore } from '@/lib/token-store';
import { resetAuthRedirectGuard } from '@/lib/api-client';
import {
  User,
  AuthUserProfile,
  SignUpRequest,
  SignInRequest,
  AuthResponse,
  ChangePasswordRequest,
} from '@/types/auth.types';
import { useToast } from '@/hooks/use-toast';
import { useNavigate, useLocation } from 'react-router-dom';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitializing: boolean;
  signUp: (data: SignUpRequest) => Promise<void>;
  signIn: (data: SignInRequest) => Promise<void>;
  signOut: () => void;
  logout: () => Promise<void>;
  changePassword: (data: ChangePasswordRequest) => Promise<void>;
  getUserProfile: () => Promise<AuthUserProfile>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  /**
   * Determine redirect path after successful login.
   * Uses intended page from ProtectedRoute's state.from if available,
   * otherwise falls back to role-based defaults.
   * Validates the path is a same-origin relative path to prevent open-redirect.
   */
  const getPostLoginRedirect = (role: string): string => {
    // Check if there's a saved intended destination from ProtectedRoute
    const intendedPath = (location.state as any)?.from;
    // Only accept well-formed relative paths (start with /, no protocol, no double-slash)
    const isSafeRelative =
      typeof intendedPath === 'string' &&
      intendedPath.startsWith('/') &&
      !intendedPath.startsWith('//') &&
      !intendedPath.includes(':') &&
      intendedPath !== '/signin' &&
      intendedPath !== '/signup';
    if (isSafeRelative) {
      return intendedPath;
    }
    const normalizedRole = String(role).toUpperCase();
    if (normalizedRole === 'PHOTOGRAPHER') return '/photographer-dashboard';
    if (normalizedRole === 'ADMIN') return '/admin';
    return '/bookings';
  };

  // Initialize auth state via silent refresh — the JWT is in-memory only
  useEffect(() => {
    const initAuth = async () => {
      const storedUser = authService.getUser();
      if (storedUser) {
        try {
          const refreshed = await authService.silentRefresh();
          tokenStore.set(refreshed.token);
          setUser(storedUser);
        } catch (err: unknown) {
          // Only sign out on explicit 401 (cookie expired/invalid).
          // Network errors, timeouts, and 5xx (Render cold start) must NOT
          // log the user out — the access token may still be valid in-memory.
          const status = (err as { response?: { status?: number } })?.response?.status;
          const isNetworkError = !(err as { response?: unknown })?.response;

          if (status === 401) {
            // Refresh token is genuinely expired — clear session
            authService.signOut();
            setUser(null);
          } else if (isNetworkError || (status && status >= 500)) {
            // Backend unreachable or cold-starting — keep user logged in
            // without a fresh access token; next API call will trigger refresh
            setUser(storedUser);
          } else {
            // Unknown error (4xx other than 401) — sign out to be safe
            authService.signOut();
            setUser(null);
          }
        }
      }
      setIsInitializing(false);
    };
    initAuth();
  }, []);

  /**
   * Listen for the custom `snapzera:auth-expired` event fired by api-client
   * when a 401 response cannot be recovered via token refresh.
   */
  useEffect(() => {
    const handleAuthExpired = (e: Event) => {
      const from = (e as CustomEvent).detail?.from;
      // Clear local auth state
      setUser(null);
      queryClient.clear();
      // Reset the redirect guard so subsequent logins work
      resetAuthRedirectGuard();
      // Navigate via React Router (preserves SPA state)
      navigate('/signin?reason=unauthorized', { replace: true, state: { from } });
      toast({
        title: 'Session Expired',
        description: 'Your session has expired. Please sign in again.',
        variant: 'destructive',
      });
    };

    window.addEventListener('snapzera:auth-expired', handleAuthExpired);
    return () => window.removeEventListener('snapzera:auth-expired', handleAuthExpired);
  }, [navigate, queryClient, toast]);

  // Cross-tab session sync: detect logout/login in other browser tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'auth_user' && !e.newValue) {
        // User data was removed in another tab — clear state here too
        setUser(null);
        queryClient.clear();
        resetAuthRedirectGuard();
        navigate('/signin?reason=unauthorized', { replace: true });
      } else if (e.key === 'auth_user' && e.newValue) {
        // User logged in from another tab — sync state
        try {
          const newUser = JSON.parse(e.newValue);
          setUser(newUser);
        } catch {
          // Ignore malformed data
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [navigate, queryClient]);

  /**
   * Sign Up Mutation
   */
  const signUpMutation = useMutation({
    mutationFn: (data: SignUpRequest) => authService.signUp(data),
    onSuccess: (response: AuthResponse, variables: SignUpRequest) => {
      // Always use the requested role from sign-up form since backend may not echo it correctly
      const effectiveRole = variables.role || response.role;
      const userData: User = {
        userId: response.userId,
        email: response.email,
        firstName: response.firstName,
        lastName: response.lastName,
        role: effectiveRole,
      };

      // Determine redirect path from response BEFORE any state updates
      const role = String(effectiveRole).toUpperCase();
      const redirectPath = getPostLoginRedirect(effectiveRole);

      // Update localStorage with corrected role (auth.service.ts may have stored the backend's role)
      localStorage.setItem('auth_user', JSON.stringify(userData));

      // Force synchronous state update so ProtectedRoute/RoleGuard see correct user
      flushSync(() => {
        setUser(userData);
      });
      
      toast({
        title: 'Account created!',
        description: 'Welcome to SnapzEra!',
      });
      
      navigate(redirectPath, { replace: true });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to create account';
      toast({
        title: 'Sign up failed',
        description: message,
        variant: 'destructive',
      });
    },
  });

  /**
   * Sign In Mutation
   */
  const signInMutation = useMutation({
    mutationFn: (data: SignInRequest) => authService.signIn(data),
    onSuccess: (response: AuthResponse) => {
      const userData: User = {
        userId: response.userId,
        email: response.email,
        firstName: response.firstName,
        lastName: response.lastName,
        role: response.role,
      };
      
      const redirectPath = getPostLoginRedirect(response.role);

      // Reset the 401-redirect guard so future 401s can trigger redirects
      resetAuthRedirectGuard();

      // Force synchronous state update so ProtectedRoute/RoleGuard see correct user
      flushSync(() => {
        setUser(userData);
      });

      toast({
        title: 'Welcome back!',
        description: `Signed in as ${response.firstName}`,
      });
      
      navigate(redirectPath, { replace: true });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Invalid email or password';
      toast({
        title: 'Sign in failed',
        description: message,
        variant: 'destructive',
      });
    },
  });

  /**
   * Sign Out
   */
  const signOut = () => {
    authService.signOut();
    setUser(null);
    queryClient.clear();
    navigate('/signin');
    
    toast({
      title: 'Signed out',
      description: 'You have been signed out successfully',
    });
  };

  /**
   * Logout Mutation (with backend call)
   */
  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      setUser(null);
      queryClient.clear();
      navigate('/signin');
      
      toast({
        title: 'Logged out',
        description: 'You have been logged out successfully',
      });
    },
    onError: (error: any) => {
      // Still clear local data even if API call fails
      authService.signOut();
      setUser(null);
      queryClient.clear();
      navigate('/signin');
      
      toast({
        title: 'Logged out',
        description: 'You have been logged out successfully',
      });
    },
  });

  /**
   * Get User Profile
   */
  const getUserProfile = async (): Promise<AuthUserProfile> => {
    return authService.getUserProfile();
  };

  /**
   * Change Password Mutation
   */
  const changePasswordMutation = useMutation({
    mutationFn: (data: ChangePasswordRequest) => authService.changePassword(data),
    onSuccess: () => {
      toast({
        title: 'Password changed',
        description: 'Your password has been updated successfully',
      });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to change password';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    },
  });

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading: signInMutation.isPending || signUpMutation.isPending || logoutMutation.isPending,
    isInitializing,
    signUp: async (data: SignUpRequest) => {
      await signUpMutation.mutateAsync(data);
    },
    signIn: async (data: SignInRequest) => {
      await signInMutation.mutateAsync(data);
    },
    signOut,
    logout: async () => {
      await logoutMutation.mutateAsync();
    },
    changePassword: async (data: ChangePasswordRequest) => {
      await changePasswordMutation.mutateAsync(data);
    },
    getUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to use auth context
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
