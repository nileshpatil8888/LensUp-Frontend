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
import paymentService from '@/services/payment.service';

describe('PaymentService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createPaymentIntent', () => {
    it('should call POST /api/v1/payments/intent with request data', async () => {
      const request = { bookingId: 'booking-123', amount: 25000 };
      const mockResponse = {
        data: {
          paymentId: 'pay-1',
          razorpayOrderId: 'order_rzp_123',
          razorpayKeyId: 'rzp_test_key',
          amount: 25000,
          currency: 'INR',
          status: 'ORDER_CREATED',
        },
      };
      vi.mocked(apiClient.post).mockResolvedValue(mockResponse);

      const result = await paymentService.createPaymentIntent(request as any);

      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/payments/intent', request);
      expect(result.razorpayOrderId).toBe('order_rzp_123');
      expect(result.status).toBe('ORDER_CREATED');
    });
  });

  describe('confirmPayment', () => {
    it('should call POST /api/v1/payments/{id}/confirm', async () => {
      const request = {
        razorpayOrderId: 'order_123',
        razorpayPaymentId: 'pay_456',
        razorpaySignature: 'sig_789',
      };
      vi.mocked(apiClient.post).mockResolvedValue({ data: { id: 'pay-1', status: 'SUCCESS' } });

      const result = await paymentService.confirmPayment('pay-1', request as any);

      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/payments/pay-1/confirm', request);
      expect(result.status).toBe('SUCCESS');
    });
  });

  describe('getPayment', () => {
    it('should call GET /api/v1/payments/{id}', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: { id: 'pay-1', amount: 25000 } });

      const result = await paymentService.getPayment('pay-1');

      expect(apiClient.get).toHaveBeenCalledWith('/api/v1/payments/pay-1');
      expect(result.id).toBe('pay-1');
    });
  });

  describe('getPaymentByBookingId', () => {
    it('should call GET /api/v1/payments/booking/{bookingId}', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: { id: 'pay-1', bookingId: 'booking-123' } });

      const result = await paymentService.getPaymentByBookingId('booking-123');

      expect(apiClient.get).toHaveBeenCalledWith('/api/v1/payments/booking/booking-123');
      expect(result.bookingId).toBe('booking-123');
    });
  });

  describe('requestRefund', () => {
    it('should call POST /api/v1/payments/{id}/refund', async () => {
      const request = { reason: 'Change of plans' };
      vi.mocked(apiClient.post).mockResolvedValue({
        data: { id: 'pay-1', status: 'REFUND_REQUESTED', refundReason: 'Change of plans' },
      });

      const result = await paymentService.requestRefund('pay-1', request as any);

      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/payments/pay-1/refund', request);
      expect(result.status).toBe('REFUND_REQUESTED');
    });
  });

  describe('getPaymentHistory', () => {
    it('should call GET /api/v1/payments/my with pagination', async () => {
      const mockHistory = {
        payments: [{ id: 'pay-1' }],
        totalAmount: 25000,
        totalCount: 1,
        page: 0,
        size: 10,
      };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockHistory });

      const result = await paymentService.getPaymentHistory(0, 10);

      expect(apiClient.get).toHaveBeenCalledWith('/api/v1/payments/my', {
        params: { page: 0, size: 10 },
      });
      expect(result.payments).toHaveLength(1);
      expect(result.totalCount).toBe(1);
    });

    it('should use default pagination values', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: { payments: [], totalCount: 0 } });

      await paymentService.getPaymentHistory();

      expect(apiClient.get).toHaveBeenCalledWith('/api/v1/payments/my', {
        params: { page: 0, size: 10 },
      });
    });
  });
});
