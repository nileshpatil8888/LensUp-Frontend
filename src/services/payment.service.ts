import apiClient from '@/lib/api-client';
import {
  CreatePaymentRequest,
  CreatePaymentResponse,
  ConfirmPaymentRequest,
  PaymentResponse,
  RefundRequest,
  PaymentHistoryResponse,
} from '@/types/payment.types';

class PaymentService {
  private readonly BASE_PATH = '/api/v1/payments';

  async createPaymentIntent(request: CreatePaymentRequest): Promise<CreatePaymentResponse> {
    const response = await apiClient.post<CreatePaymentResponse>(`${this.BASE_PATH}/intent`, request);
    return response.data;
  }

  async confirmPayment(paymentId: string, request: ConfirmPaymentRequest): Promise<PaymentResponse> {
    const response = await apiClient.post<PaymentResponse>(`${this.BASE_PATH}/${paymentId}/confirm`, request);
    return response.data;
  }

  async getPayment(paymentId: string): Promise<PaymentResponse> {
    const response = await apiClient.get<PaymentResponse>(`${this.BASE_PATH}/${paymentId}`);
    return response.data;
  }

  async getPaymentByBookingId(bookingId: string): Promise<PaymentResponse> {
    const response = await apiClient.get<PaymentResponse>(`${this.BASE_PATH}/booking/${bookingId}`);
    return response.data;
  }

  async requestRefund(paymentId: string, request: RefundRequest): Promise<PaymentResponse> {
    const response = await apiClient.post<PaymentResponse>(`${this.BASE_PATH}/${paymentId}/refund`, request);
    return response.data;
  }

  async getPaymentHistory(page = 0, size = 10): Promise<PaymentHistoryResponse> {
    const response = await apiClient.get<PaymentHistoryResponse>(`${this.BASE_PATH}/my`, {
      params: { page, size },
    });
    return response.data;
  }
}

const paymentService = new PaymentService();
export default paymentService;
