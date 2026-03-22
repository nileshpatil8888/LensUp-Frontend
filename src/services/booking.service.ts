import apiClient from '@/lib/api-client';
import {
  BookingResponse,
  BookingWithDetails,
  CreateBookingRequest,
  BookingStatus,
  BookingQueryParams,
  BookingStatsResponse
} from "@/types/booking.types";

class BookingService {
  private readonly BASE_PATH = "/api/bookings";

  /**
   * Create a new booking
   */
  async createBooking(request: CreateBookingRequest): Promise<BookingResponse> {
    const response = await apiClient.post<BookingResponse>(this.BASE_PATH, request);
    return response.data;
  }

  /**
   * Get all bookings for the current user
   */
  async getMyBookings(params?: BookingQueryParams): Promise<BookingResponse[]> {
    const response = await apiClient.get<BookingResponse[]>(`${this.BASE_PATH}/my`, {
      params
    });
    return response.data;
  }

  /**
   * Get upcoming bookings for the current user
   */
  async getUpcomingBookings(): Promise<BookingResponse[]> {
    const response = await apiClient.get<BookingResponse[]>(`${this.BASE_PATH}/my/upcoming`);
    return response.data;
  }

  /**
   * Get bookings by status
   */
  async getBookingsByStatus(status: BookingStatus): Promise<BookingResponse[]> {
    const response = await apiClient.get<BookingResponse[]>(`${this.BASE_PATH}/my`, {
      params: { status }
    });
    return response.data;
  }

  /**
   * Cancel a booking
   */
  async cancelBooking(bookingId: string): Promise<void> {
    await apiClient.put(`${this.BASE_PATH}/${bookingId}/cancel`);
  }

  /**
   * Get bookings for a specific photographer (with optional status filter)
   */
  async getPhotographerBookings(photographerId: string, status?: BookingStatus): Promise<BookingResponse[]> {
    const response = await apiClient.get<BookingResponse[]>(
      `${this.BASE_PATH}/photographer/${photographerId}`,
      { params: status ? { status } : undefined }
    );
    return response.data;
  }

  /**
   * Confirm a booking (photographer action)
   */
  async confirmBooking(bookingId: string): Promise<void> {
    await apiClient.put(`${this.BASE_PATH}/${bookingId}/confirm`);
  }

  /**
   * Reject a booking (photographer action)
   */
  async rejectBooking(bookingId: string, notes?: string): Promise<void> {
    await apiClient.put(`${this.BASE_PATH}/${bookingId}/reject`, notes ? { notes } : undefined);
  }

  /**
   * Complete a booking
   */
  async completeBooking(bookingId: string): Promise<void> {
    await apiClient.put(`${this.BASE_PATH}/${bookingId}/complete`);
  }

  /**
   * Get booking analytics for a photographer
   */
  async getPhotographerBookingStats(photographerId: string): Promise<BookingStatsResponse> {
    const response = await apiClient.get<BookingStatsResponse>(
      `${this.BASE_PATH}/photographer/${photographerId}/stats`
    );
    return response.data;
  }
}

const bookingService = new BookingService();
export default bookingService;
