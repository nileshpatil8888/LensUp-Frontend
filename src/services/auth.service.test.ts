import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UserRole } from '@/types/auth.types';

// Mock api-client before importing the service
vi.mock('@/lib/api-client', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

import apiClient from '@/lib/api-client';
import { authService } from '@/services/auth.service';
import { tokenStore } from '@/lib/token-store';

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    tokenStore.clear();
    localStorage.clear();
  });

  describe('signUp', () => {
    it('should call signup endpoint and store auth data', async () => {
      const mockResponse = {
        data: {
          token: 'test-jwt-token',
          email: 'user@test.com',
          firstName: 'John',
          lastName: 'Doe',
          role: 'CLIENT',
        },
      };

      vi.mocked(apiClient.post).mockResolvedValue(mockResponse);

      const result = await authService.signUp({
        email: 'user@test.com',
        password: 'Pass123!',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
      });

      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/auth/signup', expect.any(Object), { withCredentials: true });
      expect(result.token).toBe('test-jwt-token');
      expect(tokenStore.get()).toBe('test-jwt-token');  // token stored in memory, not localStorage
      expect(localStorage.getItem('auth_token')).toBeNull();
      expect(localStorage.getItem('auth_user')).not.toBeNull();
    });

    it('should not store auth data when no token returned', async () => {
      const mockResponse = { data: { email: 'user@test.com' } };
      vi.mocked(apiClient.post).mockResolvedValue(mockResponse);

      await authService.signUp({
        email: 'user@test.com',
        password: 'Pass123!',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
      });

      expect(localStorage.getItem('auth_token')).toBeNull();
    });
  });

  describe('signIn', () => {
    it('should call signin endpoint and store token', async () => {
      const mockResponse = {
        data: {
          token: 'signin-token',
          email: 'user@test.com',
          firstName: 'John',
          lastName: 'Doe',
          role: 'PHOTOGRAPHER',
        },
      };

      vi.mocked(apiClient.post).mockResolvedValue(mockResponse);

      const result = await authService.signIn({
        email: 'user@test.com',
        password: 'Pass123!',
      });

      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/auth/signin', expect.any(Object), { withCredentials: true });
      expect(result.token).toBe('signin-token');
      expect(tokenStore.get()).toBe('signin-token');  // token in memory, not localStorage
      expect(localStorage.getItem('auth_token')).toBeNull();
    });
  });

  describe('validateToken', () => {
    it('should call validate endpoint when token exists', async () => {
      tokenStore.set('valid-token');
      const mockResponse = { data: { valid: true, email: 'user@test.com' } };
      vi.mocked(apiClient.get).mockResolvedValue(mockResponse);

      const result = await authService.validateToken();

      expect(apiClient.get).toHaveBeenCalledWith('/api/v1/auth/validate');
      expect(result.valid).toBe(true);
    });

    it('should throw error when no token', async () => {
      await expect(authService.validateToken()).rejects.toThrow('No token found');
    });
  });

  describe('getUserProfile', () => {
    it('should fetch user profile', async () => {
      tokenStore.set('valid-token');
      const mockProfile = {
        data: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@test.com',
          role: 'CLIENT',
        },
      };
      vi.mocked(apiClient.get).mockResolvedValue(mockProfile);

      const result = await authService.getUserProfile();

      expect(apiClient.get).toHaveBeenCalledWith('/api/v1/auth/profile');
      expect(result.firstName).toBe('John');
    });

    it('should throw error when not authenticated', async () => {
      await expect(authService.getUserProfile()).rejects.toThrow(
        'No authentication token found'
      );
    });
  });

  describe('signOut', () => {
    it('should clear the in-memory token and user data from localStorage', () => {
      tokenStore.set('token');
      localStorage.setItem('auth_user', '{"email":"test@test.com"}');

      authService.signOut();

      expect(tokenStore.get()).toBeNull();
      expect(localStorage.getItem('auth_user')).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token (in-memory) and user (localStorage) exist', () => {
      tokenStore.set('token');
      localStorage.setItem('auth_user', JSON.stringify({ email: 'test@test.com' }));

      expect(authService.isAuthenticated()).toBe(true);
    });

    it('should return false when no in-memory token', () => {
      expect(authService.isAuthenticated()).toBe(false);
    });

    it('should return false when token exists but no user in localStorage', () => {
      tokenStore.set('token');
      expect(authService.isAuthenticated()).toBe(false);
    });
  });

  describe('getUser', () => {
    it('should parse and return user from localStorage', () => {
      const user = { email: 'test@test.com', firstName: 'John', lastName: 'Doe', role: 'CLIENT' };
      localStorage.setItem('auth_user', JSON.stringify(user));

      const result = authService.getUser();

      expect(result).toEqual(user);
    });

    it('should return null when no user stored', () => {
      expect(authService.getUser()).toBeNull();
    });

    it('should return null for invalid JSON', () => {
      localStorage.setItem('auth_user', 'not-json');
      expect(authService.getUser()).toBeNull();
    });
  });

  describe('changePassword', () => {
    it('should call change-password endpoint', async () => {
      tokenStore.set('valid-token');
      vi.mocked(apiClient.post).mockResolvedValue({ data: {} });

      await authService.changePassword({
        oldPassword: 'OldPass1!',
        newPassword: 'NewPass1!',
      });

      expect(apiClient.post).toHaveBeenCalledWith(
        '/api/v1/auth/change-password',
        expect.objectContaining({ oldPassword: 'OldPass1!' })
      );
    });

    it('should throw when not authenticated', async () => {
      await expect(
        authService.changePassword({ oldPassword: 'old', newPassword: 'new' })
      ).rejects.toThrow('No authentication token found');
    });
  });

  describe('signIn — error paths', () => {
    it('should propagate network errors from signIn', async () => {
      vi.mocked(apiClient.post).mockRejectedValue(new Error('Network Error'));

      await expect(
        authService.signIn({ email: 'user@test.com', password: 'Pass123!' })
      ).rejects.toThrow('Network Error');
    });

    it('should pass withCredentials: true to signIn so the refresh cookie is received', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        data: { token: 't', email: 'u@t.com', firstName: 'A', lastName: 'B', role: 'CLIENT' },
      });

      await authService.signIn({ email: 'u@t.com', password: 'Pass1!' });

      expect(apiClient.post).toHaveBeenCalledWith(
        '/api/v1/auth/signin',
        expect.any(Object),
        { withCredentials: true }
      );
    });
  });

  describe('signUp — error paths', () => {
    it('should propagate 409 conflict when email is already registered', async () => {
      const conflict = Object.assign(new Error('Email already registered'), { response: { status: 409 } });
      vi.mocked(apiClient.post).mockRejectedValue(conflict);

      await expect(
        authService.signUp({ email: 'dup@test.com', password: 'Pass123!', firstName: 'A', lastName: 'B', role: 'CLIENT' as any })
      ).rejects.toMatchObject({ response: { status: 409 } });
    });

    it('should pass withCredentials: true to signUp so the refresh cookie is received', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        data: { token: 't', email: 'u@t.com', firstName: 'A', lastName: 'B', role: 'CLIENT' },
      });

      await authService.signUp({ email: 'u@t.com', password: 'Pass123!', firstName: 'A', lastName: 'B', role: 'CLIENT' as any });

      expect(apiClient.post).toHaveBeenCalledWith(
        '/api/v1/auth/signup',
        expect.any(Object),
        { withCredentials: true }
      );
    });
  });

  describe('logout', () => {
    it('should clear in-memory token and localStorage even when backend call fails', async () => {
      tokenStore.set('token');
      localStorage.setItem('auth_user', JSON.stringify({ email: 'a@b.com' }));
      vi.mocked(apiClient.post).mockRejectedValue(new Error('401 Unauthorized'));

      await authService.logout();

      expect(tokenStore.get()).toBeNull();
      expect(localStorage.getItem('auth_user')).toBeNull();
    });

    it('should call logout endpoint with withCredentials so the HttpOnly refresh cookie is cleared', async () => {
      tokenStore.set('token');
      vi.mocked(apiClient.post).mockResolvedValue({ data: {} });

      await authService.logout();

      expect(apiClient.post).toHaveBeenCalledWith(
        '/api/v1/auth/logout',
        undefined,
        { withCredentials: true }
      );
    });
  });

  describe('forgotPassword', () => {
    it('should call forgot-password endpoint and return message', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({ data: 'Reset email sent' });

      const result = await authService.forgotPassword('user@test.com');

      expect(apiClient.post).toHaveBeenCalledWith(
        '/api/v1/auth/forgot-password',
        { email: 'user@test.com' }
      );
      expect(result).toBe('Reset email sent');
    });

    it('should propagate 404 when email is not found', async () => {
      const notFound = Object.assign(new Error('Not found'), { response: { status: 404 } });
      vi.mocked(apiClient.post).mockRejectedValue(notFound);

      await expect(authService.forgotPassword('nobody@test.com'))
        .rejects.toMatchObject({ response: { status: 404 } });
    });
  });

  describe('resetPassword', () => {
    it('should call reset-password endpoint and return success message', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({ data: 'Password reset successfully' });

      const result = await authService.resetPassword('reset-token-abc', 'NewPass1!', 'NewPass1!');

      expect(apiClient.post).toHaveBeenCalledWith(
        '/api/v1/auth/reset-password',
        { token: 'reset-token-abc', newPassword: 'NewPass1!', confirmPassword: 'NewPass1!' }
      );
      expect(result).toBe('Password reset successfully');
    });

    it('should propagate 400 when reset token is invalid or expired', async () => {
      const badRequest = Object.assign(new Error('Invalid token'), { response: { status: 400 } });
      vi.mocked(apiClient.post).mockRejectedValue(badRequest);

      await expect(authService.resetPassword('expired-token', 'NewPass1!', 'NewPass1!'))
        .rejects.toMatchObject({ response: { status: 400 } });
    });
  });

  // ── silentRefresh ──────────────────────────────────────────────────
  describe('silentRefresh', () => {
    it('should POST /api/v1/auth/refresh with withCredentials and return new token', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({ data: { token: 'new-access-token' } });

      const result = await authService.silentRefresh();

      expect(apiClient.post).toHaveBeenCalledWith(
        '/api/v1/auth/refresh',
        {},
        { withCredentials: true }
      );
      expect(result.token).toBe('new-access-token');
    });

    it('should propagate 401 when the refresh cookie is expired or missing', async () => {
      const unauthorized = Object.assign(new Error('Unauthorized'), { response: { status: 401 } });
      vi.mocked(apiClient.post).mockRejectedValue(unauthorized);

      await expect(authService.silentRefresh()).rejects.toMatchObject({ response: { status: 401 } });
    });

    it('should propagate network errors without masking them', async () => {
      vi.mocked(apiClient.post).mockRejectedValue(new Error('Network Error'));

      await expect(authService.silentRefresh()).rejects.toThrow('Network Error');
    });
  });
});
