/**
 * Token utility functions for JWT handling
 */

export interface DecodedToken {
  sub: string;
  iat: number;
  exp: number;
}

/**
 * Decode JWT token (without verification).
 * Validates basic JWT structure (3 parts, valid base64, required claims).
 */
export const decodeToken = (token: string): DecodedToken | null => {
  try {
    const parts = token.split('.');
    // JWT must have exactly 3 parts: header.payload.signature
    if (parts.length !== 3) {
      console.error('Invalid JWT structure: expected 3 parts, got', parts.length);
      return null;
    }

    const base64Url = parts[1];
    if (!base64Url || base64Url.length === 0) return null;

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const decoded = JSON.parse(jsonPayload);

    // Validate required claims exist and are the right type
    if (typeof decoded.sub !== 'string' || typeof decoded.exp !== 'number') {
      console.error('Token missing required claims (sub, exp)');
      return null;
    }

    return decoded;
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
};

/**
 * Check if token is expired
 */
export const isTokenExpired = (token: string): boolean => {
  const decoded = decodeToken(token);
  if (!decoded) return true;

  const currentTime = Date.now() / 1000; // Convert to seconds
  return decoded.exp < currentTime;
};

/**
 * Get token expiration time in milliseconds
 */
export const getTokenExpiration = (token: string): number | null => {
  const decoded = decodeToken(token);
  if (!decoded) return null;
  return decoded.exp * 1000; // Convert to milliseconds
};

/**
 * Get time remaining until token expires (in milliseconds)
 */
export const getTokenTimeRemaining = (token: string): number => {
  const decoded = decodeToken(token);
  if (!decoded) return 0;

  const currentTime = Date.now();
  const expirationTime = decoded.exp * 1000;
  const remaining = expirationTime - currentTime;

  return remaining > 0 ? remaining : 0;
};

/**
 * Format time remaining for display
 */
export const formatTimeRemaining = (milliseconds: number): string => {
  if (milliseconds === 0) return 'Expired';

  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? 's' : ''}`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''}`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''}`;
  return `${seconds} second${seconds > 1 ? 's' : ''}`;
};
