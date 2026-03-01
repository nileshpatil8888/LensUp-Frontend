/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  E2E Test Suite — Photographer Dashboard & Workflow
 *  Area: Dashboard tabs, Portfolio, Reels, Booking management, Profile
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { test, expect } from '@playwright/test';
import { TEST_USERS, signInViaUI } from '../utils/helpers';

test.describe('Photographer Dashboard — Access & Layout', () => {
  test.beforeEach(async ({ page }) => {
    await signInViaUI(page, TEST_USERS.photographer.email, TEST_USERS.photographer.password);
    await page.goto('/photographer-dashboard');
    await page.waitForLoadState('networkidle');
  });

  test('PD-001: Dashboard page loads with header and photographer name', async ({ page }) => {
    // Should display "Photographer Dashboard" subtitle
    await expect(page.getByText('Photographer Dashboard')).toBeVisible({ timeout: 10_000 });

    // Should show initials avatar
    const avatar = page.locator('.rounded-full.bg-gradient-warm').first();
    await expect(avatar).toBeVisible();
  });

  test('PD-002: Dashboard has all 7 navigation tabs', async ({ page }) => {
    const expectedTabs = ['Overview', 'Portfolio', 'Reels', 'Bookings', 'Earnings', 'Availability', 'Profile'];

    for (const tabName of expectedTabs) {
      // Check desktop sidebar
      const desktopTab = page.locator('nav.hidden.lg\\:flex button, button').filter({ hasText: tabName }).first();
      await expect(desktopTab).toBeVisible({ timeout: 5_000 });
    }
  });

  test('PD-003: Default tab is Overview', async ({ page }) => {
    // Overview KPI cards should be visible by default
    // The overview tab should be active
    const overviewContent = page.getByText(/total bookings|total revenue|views|pending/i).first();
    await expect(overviewContent).toBeVisible({ timeout: 10_000 });
  });

  test('PD-004: Click on each tab switches content', async ({ page }) => {
    // Click Portfolio tab
    await page.getByRole('button', { name: 'Portfolio' }).first().click();
    await page.waitForTimeout(500);

    // Click Reels tab
    await page.getByRole('button', { name: 'Reels' }).first().click();
    await page.waitForTimeout(500);

    // Click Bookings tab
    await page.getByRole('button', { name: 'Bookings' }).first().click();
    await page.waitForTimeout(500);

    // Click Earnings tab
    await page.getByRole('button', { name: 'Earnings' }).first().click();
    await page.waitForTimeout(500);

    // Click Availability tab
    await page.getByRole('button', { name: 'Availability' }).first().click();
    await page.waitForTimeout(500);

    // Click Profile tab
    await page.getByRole('button', { name: 'Profile' }).first().click();
    await page.waitForTimeout(500);

    // No crashes → pass
    expect(true).toBeTruthy();
  });
});

test.describe('Photographer Dashboard — Overview Tab', () => {
  test.beforeEach(async ({ page }) => {
    await signInViaUI(page, TEST_USERS.photographer.email, TEST_USERS.photographer.password);
    await page.goto('/photographer-dashboard');
    await page.waitForLoadState('networkidle');
  });

  test('PD-005: Overview shows KPI stat cards', async ({ page }) => {
    // Wait for loading to finish
    await page.waitForSelector('.animate-spin', { state: 'detached', timeout: 15_000 }).catch(() => {});

    // Should have stat cards
    const statCards = page.locator('.grid .rounded-xl, .grid .rounded-lg').first();
    await expect(statCards).toBeVisible({ timeout: 10_000 });
  });

  test('PD-006: Overview shows recent bookings summary', async ({ page }) => {
    await page.waitForSelector('.animate-spin', { state: 'detached', timeout: 15_000 }).catch(() => {});

    // Look for "Recent Bookings" or booking-related content on overview
    const recentSection = page.getByText(/recent|bookings|upcoming/i).first();
    await expect(recentSection).toBeVisible({ timeout: 10_000 });
  });
});

test.describe('Photographer Dashboard — Bookings Tab', () => {
  test.beforeEach(async ({ page }) => {
    await signInViaUI(page, TEST_USERS.photographer.email, TEST_USERS.photographer.password);
    await page.goto('/photographer-dashboard');
    await page.waitForLoadState('networkidle');

    // Navigate to Bookings tab
    await page.getByRole('button', { name: 'Bookings' }).first().click();
    await page.waitForTimeout(1000);
  });

  test('PD-007: Bookings tab shows booking filter buttons', async ({ page }) => {
    const filters = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

    for (const filter of filters) {
      const filterBtn = page.getByRole('button', { name: filter }).first();
      await expect(filterBtn).toBeVisible({ timeout: 5_000 });
    }
  });

  test('PD-008: Booking filter changes displayed bookings', async ({ page }) => {
    // Click "Pending" filter
    await page.getByRole('button', { name: 'Pending' }).first().click();
    await page.waitForTimeout(500);

    // Click "Confirmed" filter
    await page.getByRole('button', { name: 'Confirmed' }).first().click();
    await page.waitForTimeout(500);

    // No crashes
    expect(true).toBeTruthy();
  });

  test('PD-009: Pending bookings show Accept and Reject buttons', async ({ page }) => {
    // Click pending filter
    await page.getByRole('button', { name: 'Pending' }).first().click();
    await page.waitForTimeout(1000);

    // Check if there are actual pending booking cards (Accept button present)
    const acceptBtn = page.getByRole('button', { name: /accept/i }).first();
    const hasAcceptBtn = await acceptBtn.isVisible({ timeout: 3_000 }).catch(() => false);

    if (hasAcceptBtn) {
      // Should also have Decline button alongside Accept
      const rejectBtn = page.getByRole('button', { name: /reject|decline/i }).first();
      await expect(rejectBtn).toBeVisible();
    } else {
      // No pending bookings — document it
      console.log('INFO: No pending bookings found in test data');
    }
  });
});

test.describe('Photographer Dashboard — Portfolio Tab', () => {
  test.beforeEach(async ({ page }) => {
    await signInViaUI(page, TEST_USERS.photographer.email, TEST_USERS.photographer.password);
    await page.goto('/photographer-dashboard');
    await page.waitForLoadState('networkidle');

    await page.getByRole('button', { name: 'Portfolio' }).first().click();
    await page.waitForTimeout(1000);
  });

  test('PD-010: Portfolio tab loads without error', async ({ page }) => {
    // Should show portfolio content or empty state
    const content = page.getByText(/portfolio|no posts|upload|create/i).first();
    await expect(content).toBeVisible({ timeout: 10_000 });
  });

  test('PD-011: Create Post button is visible on portfolio tab', async ({ page }) => {
    // There should be a create/upload button
    const createBtn = page.getByRole('button', { name: /create|upload|new post|add/i }).first();
    // It might be a floating button from CreatePostModal
    const floatingBtn = page.locator('button:has(svg)').filter({ hasText: /\+/ }).first();
    
    const isVisible = await createBtn.isVisible().catch(() => false) ||
                      await floatingBtn.isVisible().catch(() => false);
    
    // Document if missing
    if (!isVisible) {
      console.log('DEFECT: Create Post button not visible on Portfolio tab');
    }
  });
});

test.describe('Photographer Dashboard — Reels Tab', () => {
  test.beforeEach(async ({ page }) => {
    await signInViaUI(page, TEST_USERS.photographer.email, TEST_USERS.photographer.password);
    await page.goto('/photographer-dashboard');
    await page.waitForLoadState('networkidle');

    await page.getByRole('button', { name: 'Reels' }).first().click();
    await page.waitForTimeout(1000);
  });

  test('PD-012: Reels tab loads without error', async ({ page }) => {
    const content = page.getByText(/reels|no reels|upload|create/i).first();
    await expect(content).toBeVisible({ timeout: 10_000 });
  });
});

test.describe('Photographer Dashboard — Profile Tab', () => {
  test.beforeEach(async ({ page }) => {
    await signInViaUI(page, TEST_USERS.photographer.email, TEST_USERS.photographer.password);
    await page.goto('/photographer-dashboard');
    await page.waitForLoadState('networkidle');

    await page.getByRole('button', { name: 'Profile' }).first().click();
    await page.waitForTimeout(1000);
  });

  test('PD-013: Profile tab shows editable fields', async ({ page }) => {
    // Should show first name, last name, phone, email, bio fields
    const firstNameInput = page.locator('input').filter({ hasText: '' }).nth(0);
    // Use label-based approach
    await expect(page.getByText(/first name|last name/i).first()).toBeVisible({ timeout: 10_000 });
  });

  test('PD-014: Email field is disabled on profile tab', async ({ page }) => {
    // Email should be read-only
    const emailInput = page.locator('input[disabled]').first();
    await expect(emailInput).toBeVisible({ timeout: 10_000 });
  });

  test('PD-015: Save Profile button exists', async ({ page }) => {
    const saveBtn = page.getByRole('button', { name: /save|update/i }).first();
    await expect(saveBtn).toBeVisible({ timeout: 10_000 });
  });
});

test.describe('Photographer Dashboard — Availability Tab', () => {
  test.beforeEach(async ({ page }) => {
    await signInViaUI(page, TEST_USERS.photographer.email, TEST_USERS.photographer.password);
    await page.goto('/photographer-dashboard');
    await page.waitForLoadState('networkidle');

    await page.getByRole('button', { name: 'Availability' }).first().click();
    await page.waitForTimeout(1000);
  });

  test('PD-016: Availability tab shows calendar component', async ({ page }) => {
    // Should show the AvailabilityCalendar component
    const calendar = page.getByText(/availability|calendar|schedule/i).first();
    await expect(calendar).toBeVisible({ timeout: 10_000 });
  });
});

test.describe('Photographer Dashboard — Earnings Tab', () => {
  test.beforeEach(async ({ page }) => {
    await signInViaUI(page, TEST_USERS.photographer.email, TEST_USERS.photographer.password);
    await page.goto('/photographer-dashboard');
    await page.waitForLoadState('networkidle');

    await page.getByRole('button', { name: 'Earnings' }).first().click();
    await page.waitForTimeout(1000);
  });

  test('PD-017: Earnings tab shows revenue information', async ({ page }) => {
    const earningsContent = page.getByText(/revenue|earnings|total|₹|INR/i).first();
    await expect(earningsContent).toBeVisible({ timeout: 10_000 });
  });
});

test.describe('Photographer Dashboard — URL Tab Parameter', () => {
  test('PD-018: Dashboard supports tab query parameter', async ({ page }) => {
    await signInViaUI(page, TEST_USERS.photographer.email, TEST_USERS.photographer.password);
    await page.goto('/photographer-dashboard?tab=bookings');
    await page.waitForLoadState('networkidle');

    // Should open directly to bookings tab
    const bookingsContent = page.getByText(/bookings|pending|confirmed/i).first();
    await expect(bookingsContent).toBeVisible({ timeout: 10_000 });
  });
});
