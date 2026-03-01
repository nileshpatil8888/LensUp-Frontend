import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { isTokenExpired, getTokenTimeRemaining, formatTimeRemaining } from '@/utils/tokenUtils';

// Base API URL from environment variables - Use API Gateway
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8089';

/**
 * Create axios instance with default configuration
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest', // Helps prevent CSRF on older servers
  },
  // Never follow redirects to foreign origins (prevent open-redirect attacks)
  maxRedirects: 0,
});

/**
 * Request interceptor - Add JWT token to requests
 */
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('auth_token');
    
    // Check if this is an auth endpoint (sign-in, sign-up) - these should NOT have auth headers
    const isAuthEndpoint = config.url?.includes('/api/v1/auth/signin') || 
                          config.url?.includes('/api/v1/auth/signup');
    
    console.log('API Request:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      hasToken: !!token,
      isAuthEndpoint,
      baseURL: config.baseURL
    });

    // Don't add token to auth endpoints (sign-in, sign-up)
    if (isAuthEndpoint) {
      console.log('Skipping token for auth endpoint');
      return config;
    }

    // Check if token is expired BEFORE making the request
    if (token) {
      if (isTokenExpired(token)) {
        const timeRemaining = getTokenTimeRemaining(token);
        console.error('Token is expired!', {
          expired: true,
          timeRemaining: formatTimeRemaining(timeRemaining)
        });
        
        // Clear expired token
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        
        // Redirect to signin if not already there
        if (!['/signin', '/signup'].includes(window.location.pathname)) {
          console.warn('Redirecting to signin due to expired token');
          window.location.href = '/signin?reason=expired';
        }
        
        return Promise.reject(new Error('Token expired'));
      }

      const timeRemaining = getTokenTimeRemaining(token);
      console.log('Token status:', {
        valid: true,
        expiresIn: formatTimeRemaining(timeRemaining)
      });

      if (config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - Handle common errors
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log('API Response:', {
      status: response.status,
      url: response.config.url,
      method: response.config.method?.toUpperCase()
    });
    return response;
  },
  (error) => {
    console.error('API Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      data: error.response?.data
    });
    
    // Handle 403 Forbidden (role-based access denied)
    if (error.response?.status === 403) {
      console.warn('Access denied: insufficient permissions for', error.config?.url);
      // Attach a typed flag so UI components can detect role-based denials
      error.isForbidden = true;
      error.forbiddenMessage =
        error.response?.data?.message ||
        'You do not have permission to perform this action. Only photographers can upload content.';
    }

    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      
      console.log('401 Error - Current path:', currentPath);
      
      // Only auto-logout and redirect if not already on auth pages
      // This prevents redirect loops and allows components to handle 401s gracefully
      if (!['/signin', '/signup'].includes(currentPath)) {
        console.warn('Authentication failed - token may be expired or invalid');
        
        // Only clear storage and redirect if the token exists (meaning it's invalid/expired)
        const token = localStorage.getItem('auth_token');
        console.log('401 Error - Has token:', !!token);
        
        if (token) {
          console.log('401 Error - Clearing storage and redirecting to signin');
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth_user');
          
          // Use a more gentle redirect that allows React Router to handle it
          setTimeout(() => {
            window.location.href = '/signin';
          }, 100);
        }
      }
    }
    
    // Handle network errors
    if (!error.response) {
      console.error('Network Error: Cannot connect to API server');
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
