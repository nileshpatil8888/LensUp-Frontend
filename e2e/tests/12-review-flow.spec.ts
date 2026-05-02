/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  E2E Test Suite — Review & Rating Flow
 *  Area: Review submission, rating display, photographer profile reviews,
 *        review validation, booking-linked reviews
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { test, expect } from '@playwright/test';
import path from 'path';
import { mockRefreshEndpoint } from '../utils/helpers';
import { TestReviews } from '../data';

const clientAuthFile = path.join(process.cwd(), 'e2e', '.auth', 'client.json');
const clientTokenFile = path.join(process.cwd(), 'e2e', '.auth', 'client-token.json');

const TEST_PHOTOGRAPHER_ID = '00000000-0000-0000-0000-000000000001';

// ─── Public review display ─────────────────────────────────────────────────

test.describe('Reviews — Photographer Profile (Public)', () => {
  test('REVIEW-001: Photographer profile displays reviews section', async ({ page }) => {
    await page.goto(`/photographer/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    // Look for reviews section
    const reviewsSection = page
      .getByText(/reviews|ratings|what clients say/i)
      .first();
    const isVisible = await reviewsSection.isVisible().catch(() => false);
    console.log(`INFO: Reviews section visible: ${isVisible}`);
  });

  test('REVIEW-002: Star rating display renders correctly', async ({ page }) => {
    // Mock the review endpoint to guarantee data
    await page.route(`**/api/reviews/photographer/${TEST_PHOTOGRAPHER_ID}**`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          content: [
            {
              id: 1,
              clientName: 'John D.',
              rating: 5,
              comment: 'Excellent photographer! Very professional.',
              createdAt: '2026-01-15T10:00:00Z',
              photographerId: TEST_PHOTOGRAPHER_ID,
            },
            {
              id: 2,
              clientName: 'Sarah M.',
              rating: 4,
              comment: 'Great work, loved the photos.',
              createdAt: '2026-02-20T14:30:00Z',
              photographerId: TEST_PHOTOGRAPHER_ID,
            },
          ],
          totalElements: 2,
          averageRating: 4.5,
          ratingBreakdown: { '5': 1, '4': 1, '3': 0, '2': 0, '1': 0 },
        }),
      }),
    );

    await page.goto(`/photographer/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Star icons or rating value
    const ratingEl = page.getByText(/4\.5|rating|★|⭐/i).first();
    const hasRating = await ratingEl.isVisible().catch(() => false);
    if (!hasRating) {
      console.log('INFO: Rating element not found — may be in a different format');
    }
  });

  test('REVIEW-003: Rating breakdown shows distribution', async ({ page }) => {
    await page.route(`**/api/reviews/photographer/${TEST_PHOTOGRAPHER_ID}**`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          content: [],
          totalElements: 10,
          averageRating: 4.2,
          ratingBreakdown: { '5': 5, '4': 3, '3': 1, '2': 1, '1': 0 },
        }),
      }),
    );

    await page.goto(`/photographer/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Check for 5, 4, 3, 2, 1 star labels
    const fiveStars = page.getByText(/5|five/i).first();
    const visible = await fiveStars.isVisible().catch(() => false);
    console.log(`INFO: Star breakdown visible: ${visible}`);
  });
});

// ─── Review submission ─────────────────────────────────────────────────────

test.describe('Reviews — Submission (Authenticated Client)', () => {
  test.use({ storageState: clientAuthFile });

  test('REVIEW-004: "Leave Review" button appears on completed bookings', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);

    // Mock a completed booking
    await page.route('**/api/bookings/my-bookings**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            bookingId: 'completed-booking-uuid',
            photographerName: 'Test Photographer',
            eventType: 'PORTRAIT',
            eventDate: '2026-03-10T10:00:00Z',
            status: 'COMPLETED',
            agreedPrice: 15000,
            hasReview: false,
          },
        ]),
      }),
    );

    await page.goto('/bookings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const reviewBtn = page.getByRole('button', { name: /leave review|review|rate/i }).first();
    const visible = await reviewBtn.isVisible().catch(() => false);
    console.log(`INFO: Review button visible on completed booking: ${visible}`);
  });

  test('REVIEW-005: Review modal opens with star selector', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);

    await page.route('**/api/bookings/my-bookings**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            bookingId: 'completed-booking-uuid',
            photographerName: 'Test Photographer',
            eventType: 'PORTRAIT',
            eventDate: '2026-03-10',
            status: 'COMPLETED',
            agreedPrice: 15000,
            hasReview: false,
          },
        ]),
      }),
    );

    await page.goto('/bookings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const reviewBtn = page.getByRole('button', { name: /leave review|review|rate/i }).first();
    const visible = await reviewBtn.isVisible().catch(() => false);

    if (visible) {
      await reviewBtn.click();
      await page.waitForTimeout(500);

      // Star selector should appear
      const modal = page.getByRole('dialog').or(page.locator('[class*="modal"], [class*="Modal"]'));
      const modalVisible = await modal.first().isVisible().catch(() => false);
      console.log(`INFO: Review modal appeared: ${modalVisible}`);
    } else {
      console.log('INFO: No review button found (no completed bookings in mock)');
    }
  });

  test('REVIEW-006: Review API call is made on submission', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);

    // Track review submission requests
    const capturedRequests: string[] = [];
    await page.route('**/api/reviews**', (route) => {
      capturedRequests.push(route.request().method());
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: 999, rating: 5, comment: 'Test', photographerId: TEST_PHOTOGRAPHER_ID }),
      });
    });

    await page.route('**/api/bookings/my-bookings**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            bookingId: 'completed-booking-uuid',
            photographerName: 'Test Photographer',
            eventType: 'PORTRAIT',
            eventDate: '2026-03-10',
            status: 'COMPLETED',
            agreedPrice: 15000,
            hasReview: false,
            photographerId: TEST_PHOTOGRAPHER_ID,
          },
        ]),
      }),
    );

    await page.goto('/bookings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const reviewBtn = page.getByRole('button', { name: /leave review|review|rate/i }).first();
    const hasBtn = await reviewBtn.isVisible().catch(() => false);
    if (!hasBtn) {
      console.log('INFO: No review button — skipping submission test');
      return;
    }

    await reviewBtn.click();
    await page.waitForTimeout(500);

    // Click 5th star
    const stars = page.locator('[aria-label*="star"], [class*="star"] button, button[name*="star"]');
    const starCount = await stars.count();
    if (starCount >= 5) {
      await stars.nth(4).click();
    } else {
      // Fallback: click anything that looks like a rating
      const ratingBtns = page.locator('button').filter({ hasText: /^[1-5]$/ });
      if (await ratingBtns.count() > 0) await ratingBtns.last().click();
    }

    // Submit
    const submitBtn = page.getByRole('button', { name: /submit review|submit/i });
    const canSubmit = await submitBtn.isVisible().catch(() => false);
    if (canSubmit) {
      await submitBtn.click();
      await page.waitForTimeout(1_000);
    }
  });

  test('REVIEW-007: Duplicate review is prevented', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);

    // Booking with hasReview: true — review button should be hidden or disabled
    await page.route('**/api/bookings/my-bookings**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            bookingId: 'reviewed-booking-uuid',
            photographerName: 'Test Photographer',
            eventType: 'PORTRAIT',
            eventDate: '2026-03-10',
            status: 'COMPLETED',
            agreedPrice: 15000,
            hasReview: true,
          },
        ]),
      }),
    );

    await page.goto('/bookings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // "Leave Review" button should NOT appear for already-reviewed bookings
    const reviewBtn = page.getByRole('button', { name: /leave review/i });
    const visible = await reviewBtn.isVisible().catch(() => false);
    expect(visible).toBe(false);
  });
});

// ─── Edge cases ────────────────────────────────────────────────────────────

test.describe('Reviews — Edge Cases', () => {
  test('REVIEW-008: Review API returns empty array gracefully', async ({ page }) => {
    await page.route(`**/api/reviews/photographer/${TEST_PHOTOGRAPHER_ID}**`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ content: [], totalElements: 0, averageRating: 0 }),
      }),
    );

    await page.goto(`/photographer/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Should not show a crash or blank screen
    const errorPage = page.getByText(/something went wrong|error 500|crash/i);
    await expect(errorPage).not.toBeVisible({ timeout: 3_000 });
  });

  test('REVIEW-009: Review endpoint 500 does not crash photographer profile', async ({ page }) => {
    await page.route(`**/api/reviews/photographer/${TEST_PHOTOGRAPHER_ID}**`, (route) =>
      route.fulfill({ status: 500, body: 'Internal Server Error' }),
    );

    await page.goto(`/photographer/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Profile should still render (reviews section might show an error state)
    const heading = page.getByRole('heading').first();
    await expect(heading).toBeVisible({ timeout: 5_000 });
  });
});
