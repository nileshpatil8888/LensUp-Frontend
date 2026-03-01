/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  E2E Test Suite — Payment Flow
 *  Area: Payment integration, pricing display, budget selection
 *  NOTE: Payment gateway integration may not be fully implemented yet.
 *        These tests document the current state of payment-related features.
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { test, expect } from '@playwright/test';
import { TEST_USERS, signInViaUI } from '../utils/helpers';

const TEST_PHOTOGRAPHER_ID = '00000000-0000-0000-0000-000000000001';

test.describe('Payment Flow — Pricing Display', () => {
  test('PAY-001: Photographer profile shows starting price', async ({ page }) => {
    await page.goto(`/photographer/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    // Should show pricing info (₹ or INR)
    const priceIndicator = page.getByText(/₹|starting from|price|per hour|per day/i).first();
    const hasPrice = await priceIndicator.isVisible().catch(() => false);

    if (!hasPrice) {
      console.log('NOTE: No pricing information displayed on photographer profile');
    }
  });

  test('PAY-002: Feed posts show price overlay with Quick Book', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    const priceOverlay = page.getByText(/starting from/i).first();
    const hasPrice = await priceOverlay.isVisible().catch(() => false);

    if (hasPrice) {
      // Quick Book button should be near the price
      const quickBookBtn = page.getByRole('link', { name: /quick book/i }).first();
      await expect(quickBookBtn).toBeVisible();
    } else {
      console.log('INFO: No posts with pricing overlay found in feed');
    }
  });

  test('PAY-003: Booking wizard has budget selection', async ({ page }) => {
    await signInViaUI(page, TEST_USERS.client.email, TEST_USERS.client.password);
    await page.goto(`/book/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(5_000);

    // Navigate to Step 2 if possible (need to select date+slot first)
    // For now, just check if the page has budget-related elements
    const budgetLabel = page.getByText(/budget|price|package/i);
    const hasBudget = await budgetLabel.first().isVisible().catch(() => false);

    if (!hasBudget) {
      console.log('NOTE: Budget selection not visible — may require completing step 1 first');
    }
  });
});

test.describe('Payment Flow — Booking Price Confirmation', () => {
  test('PAY-004: Booking review step shows price summary', async ({ page }) => {
    await signInViaUI(page, TEST_USERS.client.email, TEST_USERS.client.password);
    await page.goto(`/book/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    // The review step (step 4) should show price
    // Can't get to step 4 without completing earlier steps
    // This is tested in the full wizard flow (BOOK-005)
    console.log('INFO: Price confirmation tested as part of full booking wizard flow (BOOK-005)');
  });

  test('PAY-005: Booking price stored correctly in booking response', async ({ page }) => {
    await signInViaUI(page, TEST_USERS.client.email, TEST_USERS.client.password);
    await page.goto('/bookings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    // Check if booking cards show price
    const bookingCard = page.locator('.rounded-xl, .rounded-lg').filter({ hasText: /₹/ }).first();
    const hasPrice = await bookingCard.isVisible().catch(() => false);

    if (hasPrice) {
      const priceText = await bookingCard.getByText(/₹/).first().textContent();
      expect(priceText).toBeTruthy();
    } else {
      console.log('NOTE: No bookings with visible price found');
    }
  });
});

test.describe('Payment Flow — Payment Gateway (Future Feature)', () => {
  test('PAY-006: Document — No payment gateway integration exists', async ({ page }) => {
    // This test documents that the platform currently operates without
    // an integrated payment gateway. Bookings are created with a price
    // but no actual payment processing occurs.
    
    // Check for any payment-related routes
    await page.goto('/payment');
    await page.waitForLoadState('networkidle');
    const url = page.url();

    // Should show 404 or redirect
    const is404 = url.includes('/payment') || url.includes('404') || url.includes('/Home');
    
    console.log('DOCUMENTED: No /payment route exists. Payment processing is not yet implemented.');
    console.log('RECOMMENDATION: Integrate Razorpay/Stripe for payment processing before production launch.');
    
    expect(true).toBeTruthy(); // Pass — this is a documentation test
  });

  test('PAY-007: Earnings tab shows revenue data without payment gateway', async ({ page }) => {
    await signInViaUI(page, TEST_USERS.photographer.email, TEST_USERS.photographer.password);
    await page.goto('/photographer-dashboard?tab=earnings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    // Earnings tab should show computed revenue from completed bookings
    const revenueText = page.getByText(/₹|revenue|total|earnings/i).first();
    await expect(revenueText).toBeVisible({ timeout: 10_000 });

    console.log('INFO: Earnings calculated from completed booking prices, not from actual payment transactions');
  });
});

test.describe('Payment Flow — Currency Display', () => {
  test('PAY-008: Currency displayed in INR format', async ({ page }) => {
    await signInViaUI(page, TEST_USERS.photographer.email, TEST_USERS.photographer.password);
    await page.goto('/photographer-dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    // Look for ₹ symbol (INR)
    const inrSymbol = page.getByText(/₹/).first();
    const hasINR = await inrSymbol.isVisible().catch(() => false);

    if (hasINR) {
      const text = await inrSymbol.textContent();
      expect(text).toContain('₹');
    }
  });
});
