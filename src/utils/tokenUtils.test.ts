import { describe, it, expect, beforeEach } from 'vitest';
import {
  decodeToken,
  isTokenExpired,
  getTokenExpiration,
  getTokenTimeRemaining,
  formatTimeRemaining,
} from '@/utils/tokenUtils';

// Helper to create a JWT token with given payload
function createJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.fake-signature`;
}

describe('tokenUtils', () => {
  describe('decodeToken', () => {
    it('should decode a valid JWT token', () => {
      const token = createJwt({ sub: 'user@test.com', iat: 1000, exp: 2000 });

      const decoded = decodeToken(token);

      expect(decoded).not.toBeNull();
      expect(decoded!.sub).toBe('user@test.com');
      expect(decoded!.iat).toBe(1000);
      expect(decoded!.exp).toBe(2000);
    });

    it('should return null for invalid token', () => {
      const decoded = decodeToken('not-a-real-token');
      expect(decoded).toBeNull();
    });

    it('should return null for empty string', () => {
      const decoded = decodeToken('');
      expect(decoded).toBeNull();
    });
  });

  describe('isTokenExpired', () => {
    it('should return false for non-expired token', () => {
      const futureExp = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const token = createJwt({ sub: 'user', iat: 1000, exp: futureExp });

      expect(isTokenExpired(token)).toBe(false);
    });

    it('should return true for expired token', () => {
      const pastExp = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      const token = createJwt({ sub: 'user', iat: 1000, exp: pastExp });

      expect(isTokenExpired(token)).toBe(true);
    });

    it('should return true for invalid token', () => {
      expect(isTokenExpired('invalid')).toBe(true);
    });
  });

  describe('getTokenExpiration', () => {
    it('should return expiration in milliseconds', () => {
      const exp = 1700000000;
      const token = createJwt({ sub: 'user', iat: 1000, exp });

      const result = getTokenExpiration(token);

      expect(result).toBe(exp * 1000);
    });

    it('should return null for invalid token', () => {
      expect(getTokenExpiration('invalid')).toBeNull();
    });
  });

  describe('getTokenTimeRemaining', () => {
    it('should return positive value for non-expired token', () => {
      const futureExp = Math.floor(Date.now() / 1000) + 3600;
      const token = createJwt({ sub: 'user', iat: 1000, exp: futureExp });

      const remaining = getTokenTimeRemaining(token);

      expect(remaining).toBeGreaterThan(0);
      expect(remaining).toBeLessThanOrEqual(3600 * 1000);
    });

    it('should return 0 for expired token', () => {
      const pastExp = Math.floor(Date.now() / 1000) - 100;
      const token = createJwt({ sub: 'user', iat: 1000, exp: pastExp });

      expect(getTokenTimeRemaining(token)).toBe(0);
    });

    it('should return 0 for invalid token', () => {
      expect(getTokenTimeRemaining('invalid')).toBe(0);
    });
  });

  describe('formatTimeRemaining', () => {
    it('should return "Expired" for 0', () => {
      expect(formatTimeRemaining(0)).toBe('Expired');
    });

    it('should format seconds', () => {
      expect(formatTimeRemaining(5000)).toBe('5 seconds');
    });

    it('should format single second', () => {
      expect(formatTimeRemaining(1000)).toBe('1 second');
    });

    it('should format minutes', () => {
      expect(formatTimeRemaining(120000)).toBe('2 minutes');
    });

    it('should format single minute', () => {
      expect(formatTimeRemaining(60000)).toBe('1 minute');
    });

    it('should format hours', () => {
      expect(formatTimeRemaining(7200000)).toBe('2 hours');
    });

    it('should format single hour', () => {
      expect(formatTimeRemaining(3600000)).toBe('1 hour');
    });

    it('should format days', () => {
      expect(formatTimeRemaining(172800000)).toBe('2 days');
    });

    it('should format single day', () => {
      expect(formatTimeRemaining(86400000)).toBe('1 day');
    });
  });
});
