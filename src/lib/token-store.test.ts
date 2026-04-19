import { describe, it, expect, beforeEach } from 'vitest';
import { tokenStore } from '@/lib/token-store';

describe('tokenStore', () => {
  beforeEach(() => {
    tokenStore.clear();
  });

  // ── Positive ─────────────────────────────────────────────────────
  describe('set and get', () => {
    it('stores and retrieves the token', () => {
      tokenStore.set('my-jwt-token');
      expect(tokenStore.get()).toBe('my-jwt-token');
    });

    it('overwrites an existing token with a new one', () => {
      tokenStore.set('old-token');
      tokenStore.set('new-token');
      expect(tokenStore.get()).toBe('new-token');
    });
  });

  // ── Negative ─────────────────────────────────────────────────────
  describe('initial state', () => {
    it('returns null when no token has been set', () => {
      expect(tokenStore.get()).toBeNull();
    });
  });

  describe('clear', () => {
    it('removes the token so get() returns null', () => {
      tokenStore.set('some-token');
      tokenStore.clear();
      expect(tokenStore.get()).toBeNull();
    });

    it('is a no-op when called with no token stored', () => {
      expect(() => tokenStore.clear()).not.toThrow();
      expect(tokenStore.get()).toBeNull();
    });
  });

  // ── Regression ────────────────────────────────────────────────────
  describe('isolation from localStorage', () => {
    it('does NOT write the token to localStorage', () => {
      tokenStore.set('secret-jwt');
      expect(localStorage.getItem('auth_token')).toBeNull();
    });

    it('does NOT read from localStorage on get()', () => {
      localStorage.setItem('auth_token', 'stale-localStorage-token');
      // tokenStore was cleared in beforeEach — should still be null
      expect(tokenStore.get()).toBeNull();
      localStorage.clear();
    });
  });

  describe('multiple sequential tokens', () => {
    it('always returns the most recently set token', () => {
      for (let i = 0; i < 5; i++) {
        tokenStore.set(`token-${i}`);
        expect(tokenStore.get()).toBe(`token-${i}`);
      }
    });
  });
});
