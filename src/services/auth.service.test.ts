import { describe, it, expect, beforeEach, vi } from 'vitest';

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

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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
        role: 'CLIENT',
      });

      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/auth/signup', expect.any(Object));
      expect(result.token).toBe('test-jwt-token');
      expect(localStorage.getItem('auth_token')).toBe('test-jwt-token');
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
        role: 'CLIENT',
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

      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/auth/signin', expect.any(Object));
      expect(result.token).toBe('signin-token');
      expect(localStorage.getItem('auth_token')).toBe('signin-token');
    });
  });

  describe('validateToken', () => {
    it('should call validate endpoint when token exists', async () => {
      localStorage.setItem('auth_token', 'valid-token');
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
      localStorage.setItem('auth_token', 'valid-token');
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
    it('should clear localStorage', () => {
      localStorage.setItem('auth_token', 'token');
      localStorage.setItem('auth_user', '{"email":"test@test.com"}');

      authService.signOut();

      expect(localStorage.getItem('auth_token')).toBeNull();
      expect(localStorage.getItem('auth_user')).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token and user exist', () => {
      localStorage.setItem('auth_token', 'token');
      localStorage.setItem('auth_user', JSON.stringify({ email: 'test@test.com' }));

      expect(authService.isAuthenticated()).toBe(true);
    });

    it('should return false when no token', () => {
      expect(authService.isAuthenticated()).toBe(false);
    });

    it('should return false when no user', () => {
      localStorage.setItem('auth_token', 'token');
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
      localStorage.setItem('auth_token', 'valid-token');
      vi.mocked(apiClient.post).mockResolvedValue({ data: {} });

      await authService.changePassword({
        currentPassword: 'OldPass1!',
        newPassword: 'NewPass1!',
      });

      expect(apiClient.post).toHaveBeenCalledWith(
        '/api/v1/auth/change-password',
        expect.objectContaining({ currentPassword: 'OldPass1!' })
      );
    });

    it('should throw when not authenticated', async () => {
      await expect(
        authService.changePassword({ currentPassword: 'old', newPassword: 'new' })
      ).rejects.toThrow('No authentication token found');
    });
  });
});
