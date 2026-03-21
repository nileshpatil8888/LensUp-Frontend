import { describe, it, expect } from 'vitest';
import { cloudinaryService } from '@/services/cloudinary.service';

describe('CloudinaryService', () => {
  describe('upload', () => {
    it('should throw if Cloudinary is not configured', async () => {
      const file = new File(['data'], 'test.jpg', { type: 'image/jpeg' });
      // CLOUD_NAME and UPLOAD_PRESET are empty in test env
      await expect(cloudinaryService.upload(file, 'image')).rejects.toThrow('Cloudinary is not configured');
    });

    it('should throw for any file type when not configured', async () => {
      const file = new File(['data'], 'test.mp4', { type: 'video/mp4' });
      await expect(cloudinaryService.upload(file, 'video')).rejects.toThrow('Cloudinary is not configured');
    });
  });

  describe('optimizeUrl', () => {
    it('should return original URL if not a cloudinary URL', () => {
      const url = 'https://example.com/image.jpg';
      expect(cloudinaryService.optimizeUrl(url)).toBe(url);
    });

    it('should return empty/falsy URLs unchanged', () => {
      expect(cloudinaryService.optimizeUrl('')).toBe('');
    });
  });
});
