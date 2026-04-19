import apiClient from '@/lib/api-client';
import { tokenStore } from '@/lib/token-store';
import {
  SignUpRequest,
  SignInRequest,
  AuthResponse,
  TokenValidationResponse,
  ChangePasswordRequest,
  User,
  AuthUserProfile,
  UpdateProfileRequest,
} from '@/types/auth.types';
import { AxiosResponse } from 'axios';

/**
 * Auth Service - All authentication related API calls
 */
class AuthService {
  private readonly AUTH_BASE_PATH = '/api/v1/auth';

  /**
   * Sign up a new user
   */
  async signUp(data: SignUpRequest): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await apiClient.post(
      `${this.AUTH_BASE_PATH}/signup`,
      data,
      { withCredentials: true }
    );
    
    // Store token and user data in localStorage
    if (response.data.token) {
      this.storeAuthData(response.data);
    }
    
    return response.data;
  }

  /**
   * Sign in existing user
   */
  async signIn(data: SignInRequest): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await apiClient.post(
      `${this.AUTH_BASE_PATH}/signin`,
      data,
      { withCredentials: true }
    );
    
    // Store token and user data in localStorage
    if (response.data.token) {
      this.storeAuthData(response.data);
    }
    
    return response.data;
  }

  /**
   * Validate current JWT token
   */
  async validateToken(): Promise<TokenValidationResponse> {
    const token = this.getToken();
    if (!token) {
      throw new Error('No token found');
    }
    
    // apiClient automatically adds Bearer token via request interceptor
    const response: AxiosResponse<TokenValidationResponse> = await apiClient.get(
      `${this.AUTH_BASE_PATH}/validate`
    );
    
    return response.data;
  }

  /**
   * Get user profile
   */
  async getUserProfile(): Promise<AuthUserProfile> {
    const token = this.getToken();
    if (!token) {
      throw new Error('No authentication token found. Please sign in.');
    }

    // apiClient automatically adds Bearer token via request interceptor
    const response: AxiosResponse<AuthUserProfile> = await apiClient.get(
      `${this.AUTH_BASE_PATH}/profile`
    );

    return response.data;
  }

  /**
   * Update user profile
   */
  async updateProfile(data: UpdateProfileRequest): Promise<AuthUserProfile> {
    const token = this.getToken();
    if (!token) {
      throw new Error('No authentication token found. Please sign in.');
    }

    // apiClient automatically adds Bearer token via request interceptor
    const response: AxiosResponse<AuthUserProfile> = await apiClient.put(
      `${this.AUTH_BASE_PATH}/profile`,
      data
    );

    // Update stored user data with new names
    const currentUser = this.getUser();
    if (currentUser) {
      const updatedUser: User = {
        ...currentUser,
        firstName: response.data.firstName,
        lastName: response.data.lastName,
      };
      localStorage.setItem('auth_user', JSON.stringify(updatedUser));
    }

    return response.data;
  }

  /**
   * Logout user - call backend and clear local storage
   */
  async logout(): Promise<void> {
    const token = this.getToken();
    
    // Call backend logout endpoint if token exists
    if (token) {
      try {
        // Send credentials so the refresh-token HttpOnly cookie is cleared server-side
        await apiClient.post(`${this.AUTH_BASE_PATH}/logout`, undefined, { withCredentials: true });
      } catch (error) {
        console.error('Logout API call failed:', error);
        // Continue with local cleanup even if API call fails
      }
    }

    // Clear local storage
    this.signOut();
  }

  /**
   * Change user password
   */
  async changePassword(data: ChangePasswordRequest): Promise<void> {
    const token = this.getToken();
    if (!token) {
      throw new Error('No authentication token found. Please sign in.');
    }

    // apiClient automatically adds Bearer token via request interceptor
    await apiClient.post(`${this.AUTH_BASE_PATH}/change-password`, data);
  }

  /**
   * Deactivate user account
   */
  async deactivateAccount(): Promise<void> {
    const token = this.getToken();
    if (!token) {
      throw new Error('No authentication token found. Please sign in.');
    }

    // apiClient automatically adds Bearer token via request interceptor
    await apiClient.post(`${this.AUTH_BASE_PATH}/deactivate`);

    // Clear local storage after deactivation
    this.signOut();
  }

  /**
   * Request a password reset email
   */
  async forgotPassword(email: string): Promise<string> {
    const response = await apiClient.post<string>(
      `${this.AUTH_BASE_PATH}/forgot-password`,
      { email }
    );
    return response.data;
  }

  /**
   * Reset password using the token from the email link
   */
  async resetPassword(token: string, newPassword: string, confirmPassword: string): Promise<string> {
    const response = await apiClient.post<string>(
      `${this.AUTH_BASE_PATH}/reset-password`,
      { token, newPassword, confirmPassword }
    );
    return response.data;
  }

  /**
   * Sign out user - clear in-memory token and local storage
   */
  signOut(): void {
    tokenStore.clear();
    localStorage.removeItem('auth_user');
  }

  /**
   * Store authentication data: token in-memory, user metadata in localStorage
   */
  private storeAuthData(authResponse: AuthResponse): void {
    tokenStore.set(authResponse.token);
    
    const user: User = {
      userId: authResponse.userId,
      email: authResponse.email,
      firstName: authResponse.firstName,
      lastName: authResponse.lastName,
      role: authResponse.role,
    };
    
    localStorage.setItem('auth_user', JSON.stringify(user));
  }

  /**
   * Get stored JWT token (from in-memory store)
   */
  getToken(): string | null {
    return tokenStore.get();
  }

  /**
   * Get stored user data
   */
  getUser(): User | null {
    const userStr = localStorage.getItem('auth_user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr) as User;
    } catch (error) {
      console.error('Failed to parse user data:', error);
      return null;
    }
  }

  /**
   * Silent refresh — reissue an access token using the HttpOnly refresh cookie.
   * Called on page load when user metadata exists but the in-memory token is gone.
   */
  async silentRefresh(): Promise<{ token: string }> {
    const response = await apiClient.post<{ token: string }>(
      `${this.AUTH_BASE_PATH}/refresh`,
      {},
      { withCredentials: true }
    );
    return response.data;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.getUser();
  }
}

// Export singleton instance
export const authService = new AuthService();
