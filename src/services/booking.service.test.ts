import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@/lib/api-client', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

import apiClient from '@/lib/api-client';
import bookingService from '@/services/booking.service';

describe('BookingService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createBooking', () => {
    it('should call POST /api/bookings with request data', async () => {
      const bookingData = {
        photographerId: 'photo-123',
        eventDate: '2025-03-15',
        eventType: 'WEDDING',
        message: 'Need wedding photos',
      };
      const mockResponse = { data: { id: 'booking-1', ...bookingData, status: 'PENDING' } };
      vi.mocked(apiClient.post).mockResolvedValue(mockResponse);

      const result = await bookingService.createBooking(bookingData as any);

      expect(apiClient.post).toHaveBeenCalledWith('/api/bookings', bookingData);
      expect(result.status).toBe('PENDING');
    });
  });

  describe('getMyBookings', () => {
    it('should call GET /api/bookings/my', async () => {
      const mockBookings = [
        { id: '1', status: 'PENDING' },
        { id: '2', status: 'CONFIRMED' },
      ];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockBookings });

      const result = await bookingService.getMyBookings();

      expect(apiClient.get).toHaveBeenCalledWith('/api/bookings/my', { params: undefined });
      expect(result).toHaveLength(2);
    });

    it('should pass query params', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      await bookingService.getMyBookings({ status: 'PENDING' } as any);

      expect(apiClient.get).toHaveBeenCalledWith('/api/bookings/my', {
        params: { status: 'PENDING' },
      });
    });
  });

  describe('getUpcomingBookings', () => {
    it('should call GET /api/bookings/my/upcoming', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      await bookingService.getUpcomingBookings();

      expect(apiClient.get).toHaveBeenCalledWith('/api/bookings/my/upcoming');
    });
  });

  describe('getBookingsByStatus', () => {
    it('should call GET /api/bookings/my with status param', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      await bookingService.getBookingsByStatus('CONFIRMED' as any);

      expect(apiClient.get).toHaveBeenCalledWith('/api/bookings/my', {
        params: { status: 'CONFIRMED' },
      });
    });
  });

  describe('cancelBooking', () => {
    it('should call PUT /api/bookings/{id}/cancel', async () => {
      vi.mocked(apiClient.put).mockResolvedValue({ data: {} });

      await bookingService.cancelBooking('booking-123');

      expect(apiClient.put).toHaveBeenCalledWith('/api/bookings/booking-123/cancel');
    });
  });

  describe('confirmBooking', () => {
    it('should call PUT /api/bookings/{id}/confirm', async () => {
      vi.mocked(apiClient.put).mockResolvedValue({ data: {} });

      await bookingService.confirmBooking('booking-456');

      expect(apiClient.put).toHaveBeenCalledWith('/api/bookings/booking-456/confirm');
    });
  });

  describe('completeBooking', () => {
    it('should call PUT /api/bookings/{id}/complete', async () => {
      vi.mocked(apiClient.put).mockResolvedValue({ data: {} });

      await bookingService.completeBooking('booking-789');

      expect(apiClient.put).toHaveBeenCalledWith('/api/bookings/booking-789/complete');
    });
  });

  describe('getPhotographerBookingStats', () => {
    it('should call GET /api/bookings/photographer/{id}/stats', async () => {
      const mockStats = {
        totalBookings: 15,
        pendingCount: 3,
        confirmedCount: 2,
        completedCount: 8,
        cancelledCount: 1,
        rejectedCount: 1,
        totalRevenue: 350000,
        pendingRevenue: 100000,
        avgBookingPrice: 43750,
        monthlyRevenue: [
          { month: '2026-01', revenue: 150000, count: 4 },
          { month: '2026-02', revenue: 200000, count: 4 },
        ],
      };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockStats });

      const result = await bookingService.getPhotographerBookingStats('photo-123');

      expect(apiClient.get).toHaveBeenCalledWith('/api/bookings/photographer/photo-123/stats');
      expect(result.totalBookings).toBe(15);
      expect(result.completedCount).toBe(8);
      expect(result.totalRevenue).toBe(350000);
      expect(result.monthlyRevenue).toHaveLength(2);
    });
  });
});
