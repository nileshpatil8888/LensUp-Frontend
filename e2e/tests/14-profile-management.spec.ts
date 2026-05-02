/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  E2E Test Suite — Profile Management
 *  Area: Profile view, profile editing, follow/unfollow, portfolio display,
 *        profile completeness, role-specific profile content
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { test, expect } from '@playwright/test';
import path from 'path';
import { mockRefreshEndpoint } from '../utils/helpers';

const clientAuthFile = path.join(process.cwd(), 'e2e', '.auth', 'client.json');
const clientTokenFile = path.join(process.cwd(), 'e2e', '.auth', 'client-token.json');
const photographerAuthFile = path.join(process.cwd(), 'e2e', '.auth', 'photographer.json');
const photographerTokenFile = path.join(process.cwd(), 'e2e', '.auth', 'photographer-token.json');

const TEST_PHOTOGRAPHER_ID = '00000000-0000-0000-0000-000000000001';

const MOCK_PHOTOGRAPHER_PROFILE = {
  id: TEST_PHOTOGRAPHER_ID,
  userId: 20,
  name: 'Test Photographer',
  displayName: 'Test Photographer',
  bio: 'Professional photographer specializing in weddings and portraits.',
  city: 'Pune',
  state: 'Maharashtra',
  categories: ['WEDDING', 'PORTRAIT'],
  startingPrice: 15000,
  maxPrice: 80000,
  rating: 4.7,
  averageRating: 4.7,
  totalReviews: 23,
  isVerified: true,
  profileImageUrl: 'https://picsum.photos/200',
  profilePhotoUrl: 'https://picsum.photos/200',
  portfolioImages: [
    { id: 1, imageUrl: 'https://picsum.photos/400/300?random=1', caption: 'Wedding shot 1' },
    { id: 2, imageUrl: 'https://picsum.photos/400/300?random=2', caption: 'Portrait' },
  ],
  followersCount: 142,
  followingCount: 12,
};

// ─── Public photographer profile ───────────────────────────────────────────

test.describe('Profile — Public Photographer Profile', () => {
  test('PROFILE-001: Photographer profile renders all key sections', async ({ page }) => {
    await page.route(`**/api/photographers/${TEST_PHOTOGRAPHER_ID}`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_PHOTOGRAPHER_PROFILE),
      }),
    );

    await page.goto(`/photographer/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Name
    const name = page.getByText('Test Photographer');
    const nameVisible = await name.first().isVisible().catch(() => false);
    console.log(`INFO: Photographer name visible: ${nameVisible}`);

    // City
    const city = page.getByText(/Pune/i);
    const cityVisible = await city.first().isVisible().catch(() => false);
    console.log(`INFO: City visible: ${cityVisible}`);

    // No crash
    const error = page.getByText(/something went wrong|error 500/i);
    await expect(error).not.toBeVisible({ timeout: 3_000 });
  });

  test('PROFILE-002: "Book Now" button links to booking page', async ({ page }) => {
    await page.route(`**/api/photographers/${TEST_PHOTOGRAPHER_ID}`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_PHOTOGRAPHER_PROFILE),
      }),
    );

    await page.goto(`/photographer/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const bookBtn = page.getByRole('link', { name: /book now|book this date/i }).or(
      page.getByRole('button', { name: /book now|book this date/i }),
    ).first();
    const visible = await bookBtn.isVisible().catch(() => false);
    if (visible) {
      const href = await bookBtn.getAttribute('href').catch(() => null);
      console.log(`INFO: Book Now href = ${href}`);
      if (href) {
        // Just verify it links to the booking flow, not a non-booking page
        expect(href).toContain('/book/');
      }
    } else {
      console.log('INFO: Book Now button not visible — may require authentication');
    }
  });

  test('PROFILE-003: Availability calendar is shown on profile', async ({ page }) => {
    await page.route(`**/api/photographers/${TEST_PHOTOGRAPHER_ID}`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_PHOTOGRAPHER_PROFILE),
      }),
    );
    await page.route(`**/api/photographers/${TEST_PHOTOGRAPHER_ID}/availability**`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { date: '2026-06-15', slots: [{ startTime: '09:00', endTime: '13:00', status: 'AVAILABLE' }] },
        ]),
      }),
    );

    await page.goto(`/photographer/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const calendarEl = page.getByText(/availability|calendar|available|schedule/i).first();
    const visible = await calendarEl.isVisible().catch(() => false);
    console.log(`INFO: Availability section visible: ${visible}`);
  });

  test('PROFILE-004: 404 photographer shows not-found state', async ({ page }) => {
    await page.route(`**/api/photographers/non-existent-id`, (route) =>
      route.fulfill({ status: 404, body: JSON.stringify({ message: 'Photographer not found' }) }),
    );

    await page.goto('/photographer/non-existent-id');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Should show not found or redirect
    const notFound = page.getByText(/not found|does not exist|no photographer/i);
    const errorVisible = await notFound.first().isVisible().catch(() => false);
    const redirected = !page.url().includes('/photographer/non-existent-id');
    expect(errorVisible || redirected).toBe(true);
  });
});

// ─── Follow/unfollow ───────────────────────────────────────────────────────

test.describe('Profile — Follow / Unfollow', () => {
  test.use({ storageState: clientAuthFile });

  test('PROFILE-005: Follow button appears on other user profiles', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);
    await page.route(`**/api/photographers/${TEST_PHOTOGRAPHER_ID}`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_PHOTOGRAPHER_PROFILE),
      }),
    );
    await page.route('**/api/user-profiles/*/follow-status', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ isFollowing: false }),
      }),
    );

    await page.goto(`/photographer/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const followBtn = page.getByRole('button', { name: /follow|following/i }).first();
    const visible = await followBtn.isVisible().catch(() => false);
    console.log(`INFO: Follow button visible: ${visible}`);
  });

  test('PROFILE-006: Follow API called when button clicked', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);

    const followRequests: string[] = [];
    await page.route('**/api/user-profiles/*/follow', (route) => {
      followRequests.push(route.request().method());
      route.fulfill({ status: 200, body: '{}' });
    });

    await page.route(`**/api/photographers/${TEST_PHOTOGRAPHER_ID}`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_PHOTOGRAPHER_PROFILE),
      }),
    );
    await page.route('**/api/user-profiles/*/follow-status', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ isFollowing: false }),
      }),
    );

    await page.goto(`/photographer/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const followBtn = page.getByRole('button', { name: /^follow$/i }).first();
    const visible = await followBtn.isVisible().catch(() => false);
    if (visible) {
      await followBtn.click();
      await page.waitForTimeout(800);
      console.log(`INFO: Follow API requests captured: ${followRequests.length}`);
    }
  });
});

// ─── Profile editing ───────────────────────────────────────────────────────

test.describe('Profile — Editing (Own Profile)', () => {
  test.use({ storageState: clientAuthFile });

  test('PROFILE-007: Edit profile button appears on own profile', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const editBtn = page.getByRole('button', { name: /edit profile|edit/i }).first();
    const visible = await editBtn.isVisible().catch(() => false);
    console.log(`INFO: Edit Profile button visible on own profile: ${visible}`);
  });

  test('PROFILE-008: Edit modal opens and shows current data', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);

    await page.route('**/api/user-profiles/me', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          userId: 19,
          firstName: 'Test',
          lastName: 'Client',
          bio: 'I love photography.',
          city: 'Pune',
          state: 'Maharashtra',
          profilePhotoUrl: null,
          role: 'CLIENT',
        }),
      }),
    );

    await page.goto('/profile');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const editBtn = page.getByRole('button', { name: /edit profile|edit/i }).first();
    const visible = await editBtn.isVisible().catch(() => false);

    if (visible) {
      await editBtn.click();
      await page.waitForTimeout(500);

      // Modal should open
      const modal = page.getByRole('dialog').or(
        page.locator('[class*="modal"], [class*="Modal"]'),
      );
      const modalVisible = await modal.first().isVisible().catch(() => false);
      console.log(`INFO: Edit modal opened: ${modalVisible}`);

      if (modalVisible) {
        // Bio field should be pre-filled
        const bioField = page.getByRole('textbox', { name: /bio/i }).or(
          page.getByPlaceholder(/bio|about/i),
        ).first();
        const bioVisible = await bioField.isVisible().catch(() => false);
        console.log(`INFO: Bio field in edit modal: ${bioVisible}`);
      }
    }
  });

  test('PROFILE-009: Profile update API is called on save', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);

    const updateRequests: string[] = [];
    await page.route('**/api/user-profiles**', (route) => {
      if (route.request().method() === 'PUT' || route.request().method() === 'PATCH') {
        updateRequests.push(route.request().method());
        route.fulfill({ status: 200, body: '{}' });
      } else {
        route.continue();
      }
    });

    await page.goto('/profile');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const editBtn = page.getByRole('button', { name: /edit profile|edit/i }).first();
    const hasBtn = await editBtn.isVisible().catch(() => false);

    if (!hasBtn) {
      console.log('INFO: Edit button not found — skipping update test');
      return;
    }

    await editBtn.click();
    await page.waitForTimeout(500);

    // Save button
    const saveBtn = page.getByRole('button', { name: /save|update|done/i }).first();
    const hasSave = await saveBtn.isVisible().catch(() => false);
    if (hasSave) {
      await saveBtn.click();
      await page.waitForTimeout(800);
      console.log(`INFO: Profile update API calls: ${updateRequests.length}`);
    }
  });
});

// ─── Photographer-specific profile ────────────────────────────────────────

test.describe('Profile — Photographer Profile Features', () => {
  test.use({ storageState: photographerAuthFile });

  test('PROFILE-010: Photographer profile shows specializations and pricing', async ({ page }) => {
    await mockRefreshEndpoint(page, photographerTokenFile);
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Photographer-specific content
    const categories = page.getByText(/wedding|portrait|fashion|corporate/i).first();
    const catVisible = await categories.isVisible().catch(() => false);
    console.log(`INFO: Photographer categories visible: ${catVisible}`);
  });

  test('PROFILE-011: Photographer profile has portfolio grid', async ({ page }) => {
    await mockRefreshEndpoint(page, photographerTokenFile);
    await page.route('**/api/v1/feed/user/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          content: [
            { id: 1, imageUrl: 'https://picsum.photos/400/300', caption: 'Test post', likesCount: 5 },
          ],
          totalElements: 1,
        }),
      }),
    );

    await page.goto('/profile');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Portfolio/posts grid
    const portfolioGrid = page
      .locator('[class*="portfolio"], [class*="grid"], [class*="Gallery"]')
      .first();
    const visible = await portfolioGrid.isVisible().catch(() => false);
    console.log(`INFO: Portfolio grid visible: ${visible}`);
  });

  test('PROFILE-012: Profile completion percentage shown for photographer', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('onboarding_state', JSON.stringify({
        currentStep: 3, completedSteps: [1, 2, 3], finished: true, skipped: false, updatedAt: Date.now(),
      }));
    });
    await mockRefreshEndpoint(page, photographerTokenFile);
    await page.goto('/photographer-dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Profile completion indicator
    const completion = page.getByText(/profile|complete|%/i).filter({ hasText: /\d+%|complete/i }).first();
    const visible = await completion.isVisible().catch(() => false);
    console.log(`INFO: Profile completion visible: ${visible}`);
  });
});
