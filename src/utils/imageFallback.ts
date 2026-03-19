/**
 * Image fallback utilities for handling missing/broken images gracefully.
 * Prevents broken image icons from appearing in the UI.
 */

/** Generate a UI Avatars fallback URL for a given name */
export function avatarFallback(name: string): string {
  const encoded = encodeURIComponent(name || 'User');
  return `https://ui-avatars.com/api/?name=${encoded}&background=random&size=200&bold=true`;
}

/** Generate a placeholder image for posts/portfolio */
export function imageFallback(width = 800, height = 600): string {
  return `https://placehold.co/${width}x${height}/E2E8F0/94A3B8?text=Photo`;
}

/**
 * Attach a fallback handler to an image element.
 * Safe to use as onError handler — prevents infinite loops.
 */
export function handleImageError(
  event: React.SyntheticEvent<HTMLImageElement>,
  fallbackUrl?: string
): void {
  const img = event.currentTarget;
  // Prevent infinite fallback loop
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = 'true';
  img.src = fallbackUrl || imageFallback();
}

/**
 * Attach a fallback for avatar/profile images.
 */
export function handleAvatarError(
  event: React.SyntheticEvent<HTMLImageElement>,
  name?: string
): void {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = 'true';
  img.src = avatarFallback(name || 'User');
}

/**
 * Sanitize and validate an image URL.
 * Returns the URL if valid, or a fallback.
 */
export function safeImageUrl(url: string | null | undefined, fallback?: string): string {
  if (!url || url.trim() === '') return fallback || imageFallback();
  // Basic protocol validation
  if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('data:')) {
    return fallback || imageFallback();
  }
  return url;
}
