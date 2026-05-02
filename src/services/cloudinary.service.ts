/**
 * Cloudinary upload service — unsigned uploads via the Upload API.
 *
 * Requires two env vars (set in Vercel for production):
 *   VITE_CLOUDINARY_CLOUD_NAME   — your cloud name
 *   VITE_CLOUDINARY_UPLOAD_PRESET — an unsigned upload preset name
 *
 * Setup on Cloudinary (free tier — 25 GB storage, 25 GB bandwidth/mo):
 *   1. Create account at https://cloudinary.com
 *   2. Dashboard → Cloud name → copy it
 *   3. Settings → Upload → Add upload preset → Signing Mode: Unsigned
 *      - Optionally set folder = "snapzera"
 *      - Enable "Auto quality" and "Auto format" in the preset
 */

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '';

export interface CloudinaryUploadResult {
  url: string;
  secureUrl: string;
  publicId: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  resourceType: 'image' | 'video' | 'raw';
}

export type UploadResourceType = 'image' | 'video' | 'auto';

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100 MB

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

class CloudinaryService {
  get isConfigured(): boolean {
    return Boolean(CLOUD_NAME && UPLOAD_PRESET && CLOUD_NAME !== 'your_cloud_name' && UPLOAD_PRESET !== 'your_upload_preset');
  }

  /**
   * Upload a file to Cloudinary.
   * @param file       The file to upload
   * @param type       'image' | 'video' | 'auto'
   * @param folder     Optional sub-folder inside the upload preset folder
   * @param onProgress Optional progress callback (0-100)
   */
  async upload(
    file: File,
    type: UploadResourceType = 'auto',
    folder?: string,
    onProgress?: (pct: number) => void
  ): Promise<CloudinaryUploadResult> {
    if (!this.isConfigured) {
      throw new Error(
        'Cloudinary is not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.'
      );
    }

    this.validateFile(file, type);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);
    if (folder) formData.append('folder', folder);

    const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${type}/upload`;

    return new Promise<CloudinaryUploadResult>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', url);

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const data = JSON.parse(xhr.responseText);
          resolve({
            url: data.url,
            secureUrl: data.secure_url,
            publicId: data.public_id,
            format: data.format,
            width: data.width || 0,
            height: data.height || 0,
            bytes: data.bytes,
            resourceType: data.resource_type,
          });
        } else {
          try {
            const err = JSON.parse(xhr.responseText);
            reject(new Error(err.error?.message || 'Upload failed'));
          } catch {
            reject(new Error(`Upload failed (HTTP ${xhr.status})`));
          }
        }
      });

      xhr.addEventListener('error', () => reject(new Error('Network error during upload')));
      xhr.addEventListener('abort', () => reject(new Error('Upload aborted')));

      xhr.send(formData);
    });
  }

  /** Convenience: upload an image file */
  async uploadImage(
    file: File,
    onProgress?: (pct: number) => void
  ): Promise<CloudinaryUploadResult> {
    return this.upload(file, 'image', 'posts', onProgress);
  }

  /** Convenience: upload a video file */
  async uploadVideo(
    file: File,
    onProgress?: (pct: number) => void
  ): Promise<CloudinaryUploadResult> {
    return this.upload(file, 'video', 'reels', onProgress);
  }

  /** Convenience: upload a profile photo */
  async uploadProfilePhoto(
    file: File,
    onProgress?: (pct: number) => void
  ): Promise<CloudinaryUploadResult> {
    return this.upload(file, 'image', 'avatars', onProgress);
  }

  /**
   * Build an optimized Cloudinary delivery URL with transformations.
   * Falls through gracefully if the URL isn't a Cloudinary URL.
   */
  optimizeUrl(
    url: string,
    options: { width?: number; height?: number; quality?: string; format?: string } = {}
  ): string {
    if (!url || !CLOUD_NAME || !url.includes('cloudinary.com')) return url;

    const { width, height, quality = 'auto', format = 'auto' } = options;
    const transforms: string[] = [`q_${quality}`, `f_${format}`];
    if (width) transforms.push(`w_${width}`);
    if (height) transforms.push(`h_${height}`);
    if (width || height) transforms.push('c_fill');

    // Insert transformations into the URL
    return url.replace('/upload/', `/upload/${transforms.join(',')}/`);
  }

  private validateFile(file: File, type: UploadResourceType): void {
    if (type === 'image' || (type === 'auto' && file.type.startsWith('image/'))) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        throw new Error(`Unsupported image type: ${file.type}. Allowed: JPEG, PNG, WebP, GIF`);
      }
      if (file.size > MAX_IMAGE_SIZE) {
        throw new Error(`Image too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max: 10 MB`);
      }
    } else if (type === 'video' || (type === 'auto' && file.type.startsWith('video/'))) {
      if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
        throw new Error(`Unsupported video type: ${file.type}. Allowed: MP4, WebM, MOV`);
      }
      if (file.size > MAX_VIDEO_SIZE) {
        throw new Error(
          `Video too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max: 100 MB`
        );
      }
    }
  }
}

export const cloudinaryService = new CloudinaryService();
