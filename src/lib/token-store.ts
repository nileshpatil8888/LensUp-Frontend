/**
 * In-memory access token store.
 *
 * The JWT access token lives only in module scope — never in localStorage or
 * sessionStorage. This eliminates the XSS risk of persisting JWTs in Web Storage.
 *
 * On page reload the token is gone; the initialization flow in AuthContext calls
 * authService.silentRefresh() (POST /api/v1/auth/refresh with withCredentials)
 * which reissues a new access token from the HttpOnly refresh cookie.
 */
let _accessToken: string | null = null;

export const tokenStore = {
  /** Store the JWT access token in memory. */
  set: (token: string): void => {
    _accessToken = token;
  },
  /** Return the current in-memory access token, or null if not set. */
  get: (): string | null => _accessToken,
  /** Erase the access token (e.g., on sign-out or auth expiry). */
  clear: (): void => {
    _accessToken = null;
  },
};
