/**
 * Photographer Types - Matching backend DTOs
 */

export enum Category {
  WEDDING = 'WEDDING',
  PRE_WEDDING = 'PRE_WEDDING',
  PORTRAIT = 'PORTRAIT',
  FASHION = 'FASHION',
  CORPORATE = 'CORPORATE',
  FOOD = 'FOOD',
  PRODUCT = 'PRODUCT',
  LIFESTYLE = 'LIFESTYLE',
  SANGEET = 'SANGEET',
  HALDI = 'HALDI',
  MEHENDI = 'MEHENDI',
}

export interface PhotographerCardResponse {
  id: string;
  userId?: number;
  name: string;
  bio?: string;
  city: string;
  state: string;
  profileImageUrl: string;
  rating: number;
  totalReviews: number;
  startingPrice: number;
  maxPrice: number;
  categories: Category[];
  email?: string;
  isVerified?: boolean;
  completenessScore?: number;
  isVisible?: boolean;
}

export interface StatsResponse {
  averageRating: number;
  totalPhotographers: number;
  totalBookings: number;
  totalUsers: number;
}

export interface PaginatedPhotographersResponse {
  content: PhotographerCardResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface PhotographerSearchParams {
  search?: string;
  city?: string;
  state?: string;
  category?: Category;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  page?: number;
  size?: number;
}
