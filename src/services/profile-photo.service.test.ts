import { describe, it, expect, vi, beforeEach } from 'vitest';
import { profilePhotoService } from '@/services/profile-photo.service';

vi.mock('@/services/cloudinary.service', () => ({
  cloudinaryService: {
    uploadProfilePhoto: vi.fn(),
  },
}));

vi.mock('@/services/user-profile.service', () => ({
  userProfileService: {
    updateMyProfile: vi.fn(),
  },
}));

describe('ProfilePhotoService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('validateFile', () => {
    it('should accept valid JPEG file', () => {
      const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' });
      Object.defineProperty(file, 'size', { value: 1024 * 1024 }); // 1MB
      expect(profilePhotoService.validateFile(file)).toEqual({ valid: true });
    });

    it('should accept valid PNG file', () => {
      const file = new File(['data'], 'photo.png', { type: 'image/png' });
      Object.defineProperty(file, 'size', { value: 2 * 1024 * 1024 }); // 2MB
      expect(profilePhotoService.validateFile(file)).toEqual({ valid: true });
    });

    it('should reject invalid file type', () => {
      const file = new File(['data'], 'photo.gif', { type: 'image/gif' });
      const result = profilePhotoService.validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Invalid file type');
    });

    it('should reject files larger than 5MB', () => {
      const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' });
      Object.defineProperty(file, 'size', { value: 6 * 1024 * 1024 }); // 6MB
      const result = profilePhotoService.validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('too large');
    });
  });

  describe('verifyMagicBytes', () => {
    it('should reject mismatched magic bytes', async () => {
      const badBytes = new Uint8Array([0x00, 0x00, 0x00, 0x00]);
      const file = new File([badBytes], 'photo.jpg', { type: 'image/jpeg' });
      expect(await profilePhotoService.verifyMagicBytes(file)).toBe(false);
    });

    it('should reject unknown file types', async () => {
      const file = new File(['data'], 'photo.bmp', { type: 'image/bmp' });
      expect(await profilePhotoService.verifyMagicBytes(file)).toBe(false);
    });
  });

  describe('checkRateLimit', () => {
    it('should allow uploads within rate limit', () => {
      const result = profilePhotoService.checkRateLimit();
      expect(result.valid).toBe(true);
    });
  });
});
