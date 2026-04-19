/**
 * User role enum - matches backend UserRole
 */
export enum UserRole {
  CLIENT = 'CLIENT',
  PHOTOGRAPHER = 'PHOTOGRAPHER',
  ADMIN = 'ADMIN',
}

/**
 * Sign up request payload
 */
export interface SignUpRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

/**
 * Sign in request payload
 */
export interface SignInRequest {
  email: string;
  password: string;
}

/**
 * Authentication response from server
 */
export interface AuthResponse {
  userId: number;
  token: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  message: string;
}

/**
 * User data stored in context/localStorage
 */
export interface User {
  userId: number;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

/**
 * User profile response from auth-service (maps to Login entity).
 * For the full user-profile-service profile, use UserProfile from user-profile.types.ts.
 */
export interface AuthUserProfile {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phone?: string;
  bio?: string;
  profilePicture?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Token validation response
 */
export interface TokenValidationResponse {
  valid: boolean;
  email: string;
  message: string;
  userId: number;
  role: UserRole;
}

/**
 * Update profile request
 */
export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  phone?: string;
  bio?: string;
  profilePicture?: string;
}

/**
 * Change password request
 */
export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * API Error response structure
 */
export interface ApiError {
  message: string;
  status: number;
  timestamp?: string;
  path?: string;
}
