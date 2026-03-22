// Payment Types - matching backend DTOs

export enum PaymentStatus {
  PENDING = 'PENDING',
  ORDER_CREATED = 'ORDER_CREATED',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  REFUND_REQUESTED = 'REFUND_REQUESTED',
  REFUND_PROCESSING = 'REFUND_PROCESSING',
  REFUNDED = 'REFUNDED',
  PARTIALLY_REFUNDED = 'PARTIALLY_REFUNDED',
}

export enum PaymentMethod {
  RAZORPAY = 'RAZORPAY',
  UPI = 'UPI',
  CARD = 'CARD',
  NETBANKING = 'NETBANKING',
  WALLET = 'WALLET',
}

export interface CreatePaymentRequest {
  bookingId: string;
  amount: number;
  currency?: string;
  paymentMethod?: PaymentMethod;
}

export interface CreatePaymentResponse {
  paymentId: string;
  razorpayOrderId: string;
  razorpayKeyId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
}

export interface ConfirmPaymentRequest {
  razorpayPaymentId: string;
  razorpayOrderId: string;
  razorpaySignature: string;
}

export interface PaymentResponse {
  id: string;
  bookingId: string;
  userId: number;
  photographerId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  transactionId: string;
  paidAt?: string;
  refundable: boolean;
  refundDeadline?: string;
  refundAmount?: number;
  refundReason?: string;
  refundedAt?: string;
  failureReason?: string;
  createdAt: string;
}

export interface RefundRequest {
  reason: string;
  amount?: number;
}

export interface PaymentSummaryResponse {
  id: string;
  bookingId: string;
  photographerName?: string;
  amount: number;
  status: string;
  paidAt?: string;
}

export interface PaymentHistoryResponse {
  payments: PaymentSummaryResponse[];
  totalAmount: number;
  totalCount: number;
  page: number;
  size: number;
}
