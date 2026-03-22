import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { isTokenExpired } from '@/utils/tokenUtils';

// Base API URL from environment variables - Use API Gateway
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8089';

const IS_DEV = import.meta.env.DEV;

const MAX_RETRIES = 3;
const RETRY_DELAY_BASE = 1000; // 1 second
const RETRYABLE_STATUS_CODES = [502, 503, 504];

/**
 * Create axios instance with default configuration
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  maxRedirects: 0,
});

/* ── guard: only ONE 401 redirect per session ──────────────────────── */
let redirecting401 = false;

/**
 * Request interceptor - Add JWT token to requests
 */
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('auth_token');
    
    // Auth endpoints never carry a token
    const isAuthEndpoint = config.url?.includes('/api/v1/auth/signin') || 
                          config.url?.includes('/api/v1/auth/signup');
    
    if (IS_DEV) {
      console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    }

    if (isAuthEndpoint) {
      return config;
    }

    // Client-side token expiry check
    if (token) {
      if (isTokenExpired(token)) {
        // Clear expired token — components will see isAuthenticated=false
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        
        // Reject this request so callers get an error instead of a 401
        return Promise.reject(
          Object.assign(new Error('Token expired'), { isExpired: true })
        );
      }

      if (config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    return config;
  },
  (error) => {
    if (IS_DEV) console.error('[API] Request interceptor error:', error);
    return Promise.reject(error);
  }
);

/**
 * Response interceptor
 *
 * CRITICAL ACCESS CONTROL RULES:
 *  • 401 Unauthorized  → token invalid/expired → clear session, redirect to /signin ONCE
 *  • 403 Forbidden     → role mismatch       → keep session, annotate error, NEVER logout
 *  • 5xx               → server error         → propagate to caller
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    const status = error.response?.status;

    if (IS_DEV) {
      console.error(`[API Error] ${status} ${error.config?.method?.toUpperCase()} ${error.config?.url}`);
    }

    /* ── 403 Forbidden — NEVER logout, NEVER clear session ─────── */
    if (status === 403) {
      error.isForbidden = true;
      error.forbiddenMessage =
        error.response?.data?.message ||
        'You do not have permission to perform this action.';
      // Just propagate — callers show a toast or redirect to /access-denied
    }

    /* ── 401 Unauthorized — token truly invalid ────────────────── */
    if (status === 401) {
      const currentPath = window.location.pathname;
      const isAuthPage = ['/signin', '/signup'].includes(currentPath);

      // Only clear & redirect once, and never from auth pages
      if (!isAuthPage && !redirecting401) {
        redirecting401 = true;
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');

        // Use soft navigation via React Router if possible
        // Fall back to window.location only as last resort
        window.dispatchEvent(
          new CustomEvent('snapzera:auth-expired', { detail: { from: currentPath } })
        );

        // Safety net: if nothing handles the event within 300 ms, hard redirect
        setTimeout(() => {
          if (redirecting401) {
            window.location.replace('/signin?reason=unauthorized');
          }
        }, 300);
      }
    }
    
    // Network errors
    if (!error.response && IS_DEV) {
      console.error('[API] Network Error: Cannot connect to API server');
    }
    
    return Promise.reject(error);
  }
);

/**
 * Retry interceptor: retries GET requests on network errors and 502/503/504
 * with exponential backoff (1s → 2s → 4s).
 */
apiClient.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config;
  if (!config) return Promise.reject(error);

  const retryCount = ((config as unknown as Record<string, unknown>).__retryCount as number) || 0;
  const isGet = config.method?.toUpperCase() === 'GET';
  const isRetryable = !error.response || RETRYABLE_STATUS_CODES.includes(error.response.status);

  if (isGet && isRetryable && retryCount < MAX_RETRIES) {
    (config as unknown as Record<string, unknown>).__retryCount = retryCount + 1;
    const delay = RETRY_DELAY_BASE * Math.pow(2, retryCount);
    if (IS_DEV) {
      console.log(`[API] Retry ${retryCount + 1}/${MAX_RETRIES} for ${config.url} in ${delay}ms`);
    }
    await new Promise(resolve => setTimeout(resolve, delay));
    return apiClient(config);
  }

  return Promise.reject(error);
});

/** Reset the redirect guard (call after successful login) */
export const resetAuthRedirectGuard = () => { redirecting401 = false; };

export default apiClient;
