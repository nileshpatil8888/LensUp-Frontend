// Booking Types - matching backend DTOs

export enum BookingStatus {
  // UPI payment flow statuses
  AWAITING_PAYMENT  = 'AWAITING_PAYMENT',
  PAYMENT_SUBMITTED = 'PAYMENT_SUBMITTED',
  PAYMENT_FAILED    = 'PAYMENT_FAILED',
  // Standard flow statuses
  PENDING    = 'PENDING',
  CONFIRMED  = 'CONFIRMED',
  REJECTED   = 'REJECTED',
  CANCELLED  = 'CANCELLED',
  CANCELLED_BY_CLIENT       = 'CANCELLED_BY_CLIENT',
  CANCELLED_BY_PHOTOGRAPHER = 'CANCELLED_BY_PHOTOGRAPHER',
  COMPLETED  = 'COMPLETED',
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
  cancellationReason?: string;
  refundAmount?: number;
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

// ── Cancellation Types ────────────────────────────────────────────────────

export interface CancelBookingResponse {
  bookingId: string;
  status: string;
  refundAmount: number;
}

// ── UPI Payment Types ─────────────────────────────────────────────────────

/** Response from POST /api/bookings/initiate */
export interface InitiateBookingResponse {
  bookingId: string;
  /** "data:image/png;base64,..." — embed directly in <img src> */
  qrCodeBase64: string;
  /** UPI deep link — mobile only, opens UPI app */
  upiLink: string;
  amount: number;
  /** Masked UPI ID for manual entry, e.g. "mer****@okaxis" */
  maskedUpiId: string;
  /** ISO-8601 timestamp — 30 min from booking creation */
  expiresAt: string;
  serviceType: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  photographerName: string;
}

/** Admin view of a pending-payment booking */
export interface AdminBookingPaymentView {
  bookingId: string;
  clientName: string;
  clientEmail: string;
  photographerName: string;
  serviceType: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  amount: number;
  status: BookingStatus;
  /** Masked UTR: "****5678" */
  maskedUtr: string | null;
  utrSubmittedAt: string | null;
  paymentExpiresAt: string | null;
  createdAt: string;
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
