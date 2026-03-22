// Booking Types - matching backend DTOs

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED'
}

export interface CreateBookingRequest {
  photographerId: string;
  serviceType: string;
  eventDate: string; // ISO date format (YYYY-MM-DD)
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  location: string;
  price: number;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  additionalDetails?: string;
  message?: string; // New: optional message from client to photographer
}

export interface BookingResponse {
  id: string;
  photographerId?: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  serviceType: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  price: number;
  status: BookingStatus;
  createdAt?: string;
  updatedAt?: string;
  message?: string;
  photographerNotes?: string;
}

export interface BookingWithDetails extends BookingResponse {
  photographer?: {
    id: string;
    name: string;
    avatar: string;
    rating: number;
  };
  client?: {
    name: string;
    email: string;
    phone: string;
  };
}

// Query parameters interface
export interface BookingQueryParams {
  status?: BookingStatus;
  page?: number;
  size?: number;
}

// Analytics response from server
export interface MonthlyRevenue {
  month: string; // "2026-01"
  revenue: number;
  count: number;
}

export interface BookingStatsResponse {
  totalBookings: number;
  pendingCount: number;
  confirmedCount: number;
  completedCount: number;
  cancelledCount: number;
  rejectedCount: number;
  totalRevenue: number;
  pendingRevenue: number;
  avgBookingPrice: number;
  monthlyRevenue: MonthlyRevenue[];
}
