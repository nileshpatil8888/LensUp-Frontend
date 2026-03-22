import { useCallback } from 'react';
import paymentService from '@/services/payment.service';
import { CreatePaymentResponse } from '@/types/payment.types';
import { useToast } from '@/hooks/use-toast';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface UseRazorpayCheckoutOptions {
  onSuccess: (paymentId: string) => void;
  onFailure?: (error: string) => void;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function useRazorpayCheckout({ onSuccess, onFailure }: UseRazorpayCheckoutOptions) {
  const { toast } = useToast();

  const initiatePayment = useCallback(
    async (bookingId: string, amount: number, photographerName: string, userEmail: string) => {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast({ title: 'Error', description: 'Failed to load payment gateway. Please try again.', variant: 'destructive' });
        return;
      }

      let paymentIntent: CreatePaymentResponse;
      try {
        paymentIntent = await paymentService.createPaymentIntent({
          bookingId,
          amount,
        });
      } catch (error: any) {
        const msg = error.response?.data?.error || 'Failed to initiate payment';
        toast({ title: 'Payment Error', description: msg, variant: 'destructive' });
        onFailure?.(msg);
        return;
      }

      const options = {
        key: paymentIntent.razorpayKeyId,
        amount: paymentIntent.amount * 100, // paise
        currency: paymentIntent.currency,
        name: 'Snapzera',
        description: `Booking with ${photographerName}`,
        order_id: paymentIntent.razorpayOrderId,
        prefill: { email: userEmail },
        theme: { color: '#7c3aed' },
        handler: async (response: any) => {
          try {
            await paymentService.confirmPayment(paymentIntent.paymentId, {
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast({ title: 'Payment Successful!', description: 'Your booking has been confirmed.' });
            onSuccess(paymentIntent.paymentId);
          } catch {
            toast({ title: 'Payment Verification Failed', description: 'Please contact support.', variant: 'destructive' });
            onFailure?.('Payment verification failed');
          }
        },
        modal: {
          ondismiss: () => {
            toast({ title: 'Payment Cancelled', description: 'You can retry payment from your bookings.' });
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response: any) => {
        toast({
          title: 'Payment Failed',
          description: response.error?.description || 'Payment could not be processed.',
          variant: 'destructive',
        });
        onFailure?.(response.error?.description || 'Payment failed');
      });
      rzp.open();
    },
    [toast, onSuccess, onFailure]
  );

  return { initiatePayment };
}
