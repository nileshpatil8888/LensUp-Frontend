import apiClient from '@/lib/api-client';
import {
  BookingResponse,
  CreateBookingRequest,
  BookingStatus,
  BookingQueryParams,
  BookingStatsResponse,
  InitiateBookingResponse,
  AdminBookingPaymentView,
  CancelBookingResponse,
} from "@/types/booking.types";

class BookingService {
  private readonly BASE_PATH = "/api/bookings";

  // ── UPI Payment Flow ─────────────────────────────────────────────────────

  /**
   * Initiate a booking with UPI payment.
   * Returns QR code, UPI link, booking ID and 30-min expiry.
   */
  async initiateBooking(request: CreateBookingRequest): Promise<InitiateBookingResponse> {
    const response = await apiClient.post<InitiateBookingResponse>(`${this.BASE_PATH}/initiate`, request);
    return response.data;
  }

  /**
   * Submit UTR after paying in a UPI app.
   * Rate-limited: max 3 attempts per booking.
   */
  async submitUtr(bookingId: string, utrNumber: string): Promise<{ status: string; message: string; bookingId: string }> {
    const response = await apiClient.post(`${this.BASE_PATH}/${bookingId}/submit-utr`, { utrNumber });
    return response.data;
  }

  // ── Admin: Payment Verification ──────────────────────────────────────────

  /** List bookings awaiting UTR verification (admin only). */
  async adminGetPendingPayments(): Promise<AdminBookingPaymentView[]> {
    const response = await apiClient.get<AdminBookingPaymentView[]>(`${this.BASE_PATH}/admin/pending-payment`);
    return response.data;
  }

  /** Confirm a payment (admin only). */
  async adminConfirmPayment(bookingId: string): Promise<void> {
    await apiClient.patch(`${this.BASE_PATH}/${bookingId}/confirm-payment`);
  }

  /** Reject a payment with optional reason (admin only). */
  async adminRejectPayment(bookingId: string, reason?: string): Promise<void> {
    await apiClient.patch(`${this.BASE_PATH}/${bookingId}/reject-payment`, reason ? { reason } : {});
  }

  // ── Standard Booking Flow ────────────────────────────────────────────────

  async createBooking(request: CreateBookingRequest): Promise<BookingResponse> {
    const response = await apiClient.post<BookingResponse>(this.BASE_PATH, request);
    return response.data;
  }

  async getMyBookings(params?: BookingQueryParams): Promise<BookingResponse[]> {
    const response = await apiClient.get<BookingResponse[]>(`${this.BASE_PATH}/my`, { params });
    return response.data;
  }

  async getUpcomingBookings(): Promise<BookingResponse[]> {
    const response = await apiClient.get<BookingResponse[]>(`${this.BASE_PATH}/my/upcoming`);
    return response.data;
  }

  async getBookingsByStatus(status: BookingStatus): Promise<BookingResponse[]> {
    const response = await apiClient.get<BookingResponse[]>(`${this.BASE_PATH}/my`, { params: { status } });
    return response.data;
  }

  async cancelBooking(bookingId: string): Promise<void> {
    await apiClient.put(`${this.BASE_PATH}/${bookingId}/cancel`);
  }

  async cancelBookingWithReason(bookingId: string, reason?: string): Promise<CancelBookingResponse> {
    const response = await apiClient.delete<CancelBookingResponse>(`${this.BASE_PATH}/${bookingId}`, {
      data: { reason: reason || undefined },
    });
    return response.data;
  }

  async getPhotographerBookings(photographerId: string, status?: BookingStatus): Promise<BookingResponse[]> {
    const response = await apiClient.get<BookingResponse[]>(
      `${this.BASE_PATH}/photographer/${photographerId}`,
      { params: status ? { status } : undefined }
    );
    return response.data;
  }

  async confirmBooking(bookingId: string): Promise<void> {
    await apiClient.put(`${this.BASE_PATH}/${bookingId}/confirm`);
  }

  async rejectBooking(bookingId: string, notes?: string): Promise<void> {
    await apiClient.put(`${this.BASE_PATH}/${bookingId}/reject`, notes ? { notes } : undefined);
  }

  async completeBooking(bookingId: string): Promise<void> {
    await apiClient.put(`${this.BASE_PATH}/${bookingId}/complete`);
  }

  async getPhotographerBookingStats(photographerId: string): Promise<BookingStatsResponse> {
    const response = await apiClient.get<BookingStatsResponse>(`${this.BASE_PATH}/photographer/${photographerId}/stats`);
    return response.data;
  }
}

const bookingService = new BookingService();
export default bookingService;
