import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { isTokenExpired } from '@/utils/tokenUtils';
import { tokenStore } from '@/lib/token-store';

// Base API URL from environment variables - Use API Gateway
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8089';

const IS_DEV = import.meta.env.DEV;

const MAX_RETRIES = 3;
const RETRY_DELAY_BASE = 1000; // 1 second
const RETRYABLE_STATUS_CODES = [408, 502, 503, 504];

/**
 * Create axios instance with default configuration
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60s to handle Render cold starts
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  maxRedirects: 0,
});

/* ── Refresh token queue ────────────────────────────────────────────── */
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

function onRefreshResult(newToken: string) {
  refreshSubscribers.forEach(cb => cb(newToken));
  refreshSubscribers = [];
}

function subscribeToRefresh(cb: (token: string) => void) {
  refreshSubscribers.push(cb);
}

/**
 * Request interceptor - Add JWT token to requests
 */
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStore.get();
    
    // Auth endpoints never carry a token
    const isAuthEndpoint = config.url?.includes('/api/v1/auth/signin') || 
                          config.url?.includes('/api/v1/auth/signup');
    
    if (IS_DEV) {
      console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    }

    if (isAuthEndpoint) {
      return config;
    }

    // Attach token if present — let the server return 401 if expired,
    // which triggers the refresh interceptor below (silent cookie refresh).
    // Do NOT reject or clear state here — that bypasses the refresh flow.
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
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

    /* ── 401 Unauthorized — attempt token refresh, then replay ──── */
    if (status === 401) {
      const isAuthEndpoint = error.config?.url?.includes('/api/v1/auth/');
      const currentPath = window.location.pathname;
      const isAuthPage = ['/signin', '/signup'].includes(currentPath);

      // Never refresh-loop on auth endpoints or auth pages
      if (isAuthEndpoint || isAuthPage) {
        return Promise.reject(error);
      }

      if (!isRefreshing) {
        isRefreshing = true;
        axios
          .post(`${API_BASE_URL}/api/v1/auth/refresh`, {}, { withCredentials: true })
          .then(res => {
            const newToken: string = res.data.token;
            tokenStore.set(newToken);
            isRefreshing = false;
            onRefreshResult(newToken);
          })
          .catch((refreshErr: unknown) => {
            isRefreshing = false;
            // Only sign out if the refresh call got a 4xx back.
            // Network failures / 5xx (backend sleeping) should not sign the user out.
            const refreshStatus = (refreshErr as { response?: { status?: number } })?.response?.status;
            const isNetworkFailure = !(refreshErr as { response?: unknown })?.response;
            if (refreshStatus === 401 || refreshStatus === 403) {
              onRefreshResult('');
              tokenStore.clear();
              localStorage.removeItem('auth_user');
              window.dispatchEvent(
                new CustomEvent('snapzera:auth-expired', { detail: { from: currentPath } })
              );
              setTimeout(() => window.location.replace('/signin?reason=session-expired'), 300);
            } else if (isNetworkFailure || (refreshStatus && refreshStatus >= 500)) {
              // Backend unreachable — let the request fail gracefully (toast will show)
              onRefreshResult('');
            } else {
              onRefreshResult('');
              tokenStore.clear();
              localStorage.removeItem('auth_user');
              window.dispatchEvent(
                new CustomEvent('snapzera:auth-expired', { detail: { from: currentPath } })
              );
              setTimeout(() => window.location.replace('/signin?reason=session-expired'), 300);
            }
          });
      }

      return new Promise((resolve, reject) => {
        subscribeToRefresh(newToken => {
          if (!newToken) {
            return reject(error);
          }
          if (error.config?.headers) {
            error.config.headers.Authorization = `Bearer ${newToken}`;
          }
          resolve(apiClient(error.config!));
        });
      });
    }
    
    // Network errors
    if (!error.response && IS_DEV) {
      console.error('[API] Network Error: Cannot connect to API server');
    }
    
    return Promise.reject(error);
  }
);

/**
 * Retry interceptor: retries GET requests and auth POST endpoints on network
 * errors / 408 / 502-504 with exponential backoff (1s → 2s → 4s).
 */
apiClient.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config;
  if (!config) return Promise.reject(error);

  const retryCount = ((config as unknown as Record<string, unknown>).__retryCount as number) || 0;
  const method = config.method?.toUpperCase();
  const isGet = method === 'GET';
  // Auth endpoints are idempotent-safe to retry (signup returns 409 on duplicate, not duplicate records)
  const isAuthPost = method === 'POST' && !!config.url?.includes('/api/v1/auth/');
  // Network timeout has no response; also retry known transient status codes
  const isNetworkError = !error.response;
  const isRetryable = isNetworkError || RETRYABLE_STATUS_CODES.includes(error.response?.status ?? 0);

  if ((isGet || isAuthPost) && isRetryable && retryCount < MAX_RETRIES) {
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

/** No-op kept for backward compatibility with AuthContext imports. */
export const resetAuthRedirectGuard = () => { isRefreshing = false; };

export default apiClient;
