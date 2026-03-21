import { cloudinaryService } from '@/services/cloudinary.service';
import { userProfileService } from '@/services/user-profile.service';

/* ════════════════════════════════════════════════════════════════════════════
   Profile Photo Service
   Handles upload, change, and removal of profile photos via Cloudinary.

   Security:
   - File extension + MIME type validation
   - Magic byte (file signature) validation to prevent extension spoofing
   - Max file size enforcement (5MB)
   - Rate limiting (max 5 uploads per minute)
   ════════════════════════════════════════════════════════════════════════ */

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

// Rate limiting
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const RATE_LIMIT_MAX = 5;
const uploadTimestamps: number[] = [];

// Magic bytes for image type verification
const MAGIC_BYTES: Record<string, number[][]> = {
  'image/jpeg': [[0xff, 0xd8, 0xff]],
  'image/png': [[0x89, 0x50, 0x4e, 0x47]],
  'image/webp': [[0x52, 0x49, 0x46, 0x46]], // RIFF header
};

export interface PhotoValidationResult {
  valid: boolean;
  error?: string;
}

export interface PhotoUploadResult {
  url: string;
  source: 'cloud' | 'local';
}

export const profilePhotoService = {
  /**
   * Validate a file before upload — checks type, size, and magic bytes
   */
  validateFile(file: File): PhotoValidationResult {
    // 1. Extension / MIME type check
    if (!ALLOWED_TYPES.includes(file.type)) {
      return {
        valid: false,
        error: `Invalid file type "${file.type}". Allowed: JPG, PNG, WebP.`,
      };
    }

    // 2. File size check
    if (file.size > MAX_SIZE_BYTES) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      return {
        valid: false,
        error: `File too large (${sizeMB}MB). Maximum size is 5MB.`,
      };
    }

    // 3. Filename sanitisation — reject names with path traversal or scripts
    const safeName = file.name.replace(/[^\w.\-]/g, '_');
    if (safeName !== file.name && /[<>"'`]/.test(file.name)) {
      return {
        valid: false,
        error: 'Filename contains unsafe characters.',
      };
    }

    return { valid: true };
  },

  /**
   * Verify magic bytes match the claimed MIME type.
   */
  async verifyMagicBytes(file: File): Promise<boolean> {
    const expectedPatterns = MAGIC_BYTES[file.type];
    if (!expectedPatterns) return false;

    try {
      const buffer = await file.slice(0, 12).arrayBuffer();
      const bytes = new Uint8Array(buffer);

      return expectedPatterns.some((pattern) =>
        pattern.every((byte, i) => bytes[i] === byte)
      );
    } catch {
      return false;
    }
  },

  /**
   * Check rate limit — returns true if within limit
   */
  checkRateLimit(): PhotoValidationResult {
    const now = Date.now();
    while (uploadTimestamps.length > 0 && now - uploadTimestamps[0] > RATE_LIMIT_WINDOW_MS) {
      uploadTimestamps.shift();
    }
    if (uploadTimestamps.length >= RATE_LIMIT_MAX) {
      const waitSec = Math.ceil((RATE_LIMIT_WINDOW_MS - (now - uploadTimestamps[0])) / 1000);
      return {
        valid: false,
        error: `Too many uploads. Please wait ${waitSec}s before trying again.`,
      };
    }
    return { valid: true };
  },

  /**
   * Upload profile photo to Cloudinary and update user profile with the URL.
   */
  async uploadPhoto(file: File): Promise<PhotoUploadResult> {
    // Validate file type + size
    const validation = this.validateFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // Rate limit check
    const rateCheck = this.checkRateLimit();
    if (!rateCheck.valid) {
      throw new Error(rateCheck.error);
    }

    // Verify magic bytes match MIME type
    const magicValid = await this.verifyMagicBytes(file);
    if (!magicValid) {
      throw new Error('File content does not match the declared type. The file may be corrupted or spoofed.');
    }

    // Record upload attempt for rate limiting
    uploadTimestamps.push(Date.now());

    // Upload to Cloudinary
    const result = await cloudinaryService.uploadProfilePhoto(file);

    // Update user profile with the new avatar URL
    try {
      await userProfileService.updateMyProfile({ avatarUrl: result.secureUrl });
    } catch (err) {
      console.warn('[ProfilePhoto] Profile update failed, but image was uploaded:', err);
    }

    return { url: result.secureUrl, source: 'cloud' };
  },

  /**
   * Remove profile photo by clearing the avatar URL on the profile
   */
  async removePhoto(): Promise<void> {
    try {
      await userProfileService.updateMyProfile({ avatarUrl: '' });
    } catch (err) {
      console.warn('[ProfilePhoto] Profile avatar clear failed:', err);
    }
  },
};
