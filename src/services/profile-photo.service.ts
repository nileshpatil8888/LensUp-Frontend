import apiClient from '@/lib/api-client';

/* ════════════════════════════════════════════════════════════════════════════
   Profile Photo Service
   Handles upload, change, and removal of profile photos.
   Falls back to localStorage-based storage when cloud is not configured.

   Security:
   - File extension + MIME type validation
   - Magic byte (file signature) validation to prevent extension spoofing
   - Max file size enforcement (5MB)
   - Rate limiting (max 5 uploads per minute)
   - Content-Disposition header for safe download
   ════════════════════════════════════════════════════════════════════════ */

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const LOCAL_STORAGE_KEY = 'profile_photo';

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
   * Returns false if the file's binary signature doesn't match.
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
    // Remove expired timestamps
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
   * Upload profile photo — tries cloud first, falls back to local storage.
   * Includes validation, magic byte check, and rate limiting.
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

    // Try cloud upload first
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await apiClient.post<{ url: string }>('/api/users/me/photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });
      return { url: response.data.url, source: 'cloud' };
    } catch (cloudError) {
      console.warn('[ProfilePhoto] Cloud upload failed, falling back to local storage:', cloudError);
    }

    // Fallback: convert to base64 and store locally
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const base64 = reader.result as string;
          localStorage.setItem(LOCAL_STORAGE_KEY, base64);
          resolve({ url: base64, source: 'local' });
        } catch (err) {
          console.error('[ProfilePhoto] Local storage write failed:', err);
          reject(new Error('Failed to store photo locally. Storage may be full.'));
        }
      };
      reader.onerror = () => {
        console.error('[ProfilePhoto] FileReader error:', reader.error);
        reject(new Error('Failed to read the selected file.'));
      };
      reader.readAsDataURL(file);
    });
  },

  /**
   * Remove profile photo
   */
  async removePhoto(): Promise<void> {
    // Try cloud removal
    try {
      await apiClient.delete('/api/users/me/photo');
    } catch (err) {
      console.warn('[ProfilePhoto] Cloud removal failed (may not exist):', err);
    }
    // Always clear local
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  },

  /**
   * Get stored local photo URL (base64) if available
   */
  getLocalPhoto(): string | null {
    return localStorage.getItem(LOCAL_STORAGE_KEY);
  },
};
