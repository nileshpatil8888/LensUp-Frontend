import { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import {
  User,
  UserProfile,
  SignUpRequest,
  SignInRequest,
  AuthResponse,
  ChangePasswordRequest,
} from '@/types/auth.types';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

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
  getUserProfile: () => Promise<UserProfile>;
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

  // Initialize user from localStorage on mount
  useEffect(() => {
    console.log('AuthProvider - Initializing...');
    const storedUser = authService.getUser();
    const storedToken = authService.getToken();
    console.log('AuthProvider - Stored data:', { 
      user: storedUser, 
      hasToken: !!storedToken,
      tokenPreview: storedToken ? storedToken.substring(0, 20) + '...' : null
    });
    
    if (storedUser && storedToken) {
      setUser(storedUser);
      console.log('AuthProvider - User restored from storage:', storedUser.email);
    } else {
      console.log('AuthProvider - No stored user or token found');
    }
    
    // Mark initialization as complete
    setIsInitializing(false);
    console.log('AuthProvider - Initialization complete');
  }, []);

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
      const redirectPath = role === 'PHOTOGRAPHER'
        ? '/photographer-dashboard'
        : '/bookings';

      console.log('SignUp - Success:', { email: response.email, role: response.role, effectiveRole, redirectPath });

      // Update localStorage with corrected role (auth.service.ts may have stored the backend's role)
      localStorage.setItem('auth_user', JSON.stringify(userData));

      // Force synchronous state update so ProtectedRoute/RoleGuard see correct user
      flushSync(() => {
        setUser(userData);
      });
      
      toast({
        title: 'Account created!',
        description: 'Welcome to LensUp!',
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
      console.log('SignIn - Success response:', { 
        email: response.email, 
        role: response.role,
        hasToken: !!response.token 
      });
      
      const userData: User = {
        userId: response.userId,
        email: response.email,
        firstName: response.firstName,
        lastName: response.lastName,
        role: response.role,
      };
      setUser(userData);
      
      console.log('SignIn - User state updated:', userData);
      console.log('SignIn - Storage check:', {
        token: localStorage.getItem('auth_token')?.substring(0, 20) + '...',
        user: localStorage.getItem('auth_user')
      });
      
      // Determine redirect path from response BEFORE any async state updates
      const role = String(response.role).toUpperCase();
      const redirectPath = role === 'PHOTOGRAPHER'
        ? '/photographer-dashboard'
        : '/bookings';
      
      console.log('SignIn - Redirect:', { role: response.role, redirectPath });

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
      console.error('SignIn - Error:', error);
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
  const getUserProfile = async (): Promise<UserProfile> => {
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
