import { describe, it, expect } from 'vitest';
import {
  avatarFallback,
  imageFallback,
  safeImageUrl,
} from '@/utils/imageFallback';

describe('imageFallback utils', () => {
  describe('avatarFallback', () => {
    it('should generate UI Avatars URL with name', () => {
      const url = avatarFallback('John Doe');
      expect(url).toContain('ui-avatars.com');
      expect(url).toContain('John%20Doe');
      expect(url).toContain('size=200');
    });

    it('should fallback to "User" when name is empty', () => {
      const url = avatarFallback('');
      expect(url).toContain('User');
    });
  });

  describe('imageFallback', () => {
    it('should generate placeholder with default dimensions', () => {
      const url = imageFallback();
      expect(url).toContain('800x600');
      expect(url).toContain('placehold.co');
    });

    it('should generate placeholder with custom dimensions', () => {
      const url = imageFallback(400, 300);
      expect(url).toContain('400x300');
    });
  });

  describe('safeImageUrl', () => {
    it('should return valid https URL unchanged', () => {
      const url = 'https://example.com/image.jpg';
      expect(safeImageUrl(url)).toBe(url);
    });

    it('should return valid http URL unchanged', () => {
      const url = 'http://example.com/image.jpg';
      expect(safeImageUrl(url)).toBe(url);
    });

    it('should return valid data: URL unchanged', () => {
      const url = 'data:image/png;base64,abc123';
      expect(safeImageUrl(url)).toBe(url);
    });

    it('should return fallback for null/undefined', () => {
      expect(safeImageUrl(null)).toContain('placehold.co');
      expect(safeImageUrl(undefined)).toContain('placehold.co');
    });

    it('should return fallback for empty string', () => {
      expect(safeImageUrl('')).toContain('placehold.co');
    });

    it('should return fallback for invalid protocol', () => {
      expect(safeImageUrl('javascript:alert(1)')).toContain('placehold.co');
    });

    it('should use custom fallback when provided', () => {
      expect(safeImageUrl('', '/default.png')).toBe('/default.png');
    });
  });
});
