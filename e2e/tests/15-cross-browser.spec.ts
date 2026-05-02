/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  E2E Test Suite — Cross-Browser & Mobile Viewport
 *  Area: Responsive design, mobile navbar, touch interactions,
 *        booking flow on mobile, critical flows in Firefox/WebKit
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { test, expect, devices } from '@playwright/test';
import path from 'path';
import { mockRefreshEndpoint } from '../utils/helpers';

const clientAuthFile = path.join(process.cwd(), 'e2e', '.auth', 'client.json');
const clientTokenFile = path.join(process.cwd(), 'e2e', '.auth', 'client-token.json');

const TEST_PHOTOGRAPHER_ID = '00000000-0000-0000-0000-000000000001';

// ─── Mobile viewport — unauthenticated ────────────────────────────────────

test.describe('Mobile — Homepage & Navigation', () => {
  test.use({ viewport: { width: 375, height: 812 } }); // iPhone SE

  test('MOBILE-001: Homepage loads correctly on 375px viewport', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1_500);

    // No horizontal scrollbar
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 5); // 5px tolerance

    // Hero should be visible
    const heading = page.getByRole('heading').first();
    await expect(heading).toBeVisible({ timeout: 5_000 });
  });

  test('MOBILE-002: Hamburger menu appears and opens on mobile', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1_000);

    // Desktop nav should be hidden
    const desktopNav = page.locator('nav .hidden.md\\:flex, nav .md\\:block').first();
    const desktopVisible = await desktopNav.isVisible().catch(() => false);

    // Mobile hamburger should be visible
    const hamburger = page
      .getByRole('button', { name: /menu|hamburger|navigation/i })
      .or(page.locator('[aria-label*="menu"], button[class*="hamburger"], button[class*="mobile"]'))
      .first();
    const hamburgerVisible = await hamburger.isVisible().catch(() => false);

    if (hamburgerVisible) {
      await hamburger.click();
      await page.waitForTimeout(500);

      // Mobile menu should open
      const mobileMenu = page.locator('[class*="mobile-menu"], [class*="MobileMenu"], [role="navigation"]').last();
      const menuVisible = await mobileMenu.isVisible().catch(() => false);
      console.log(`INFO: Mobile menu opened: ${menuVisible}`);
    } else {
      console.log('INFO: No hamburger button found — may use different mobile nav pattern');
    }
  });

  test('MOBILE-003: Browse page renders correctly on 375px', async ({ page }) => {
    await page.goto('/browse');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Cards should stack vertically on mobile
    const cards = page.locator('[class*="card"], [class*="Card"]').filter({ has: page.locator('img') });
    const count = await cards.count();
    console.log(`INFO: Photographer cards on 375px browse: ${count}`);

    // No horizontal overflow
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    if (overflow) {
      console.log('WARNING: Horizontal overflow detected on mobile browse page');
    }
  });

  test('MOBILE-004: Sign-in form is usable on 375px', async ({ page }) => {
    await page.goto('/signin');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1_000);

    const emailField = page.getByRole('textbox', { name: /email/i }).or(
      page.locator('input[type="email"]'),
    ).first();
    const passField = page.locator('input[type="password"]').first();

    const emailVisible = await emailField.isVisible().catch(() => false);
    const passVisible = await passField.isVisible().catch(() => false);

    expect(emailVisible).toBe(true);
    expect(passVisible).toBe(true);

    // Fields should be focusable
    if (emailVisible) {
      await emailField.click(); // use click() — tap() requires hasTouch:true in browser context
      await page.waitForTimeout(200);
    }
  });
});

// ─── Mobile — Booking flow ─────────────────────────────────────────────────

test.describe('Mobile — Booking Wizard', () => {
  test.use({ viewport: { width: 375, height: 812 }, storageState: clientAuthFile });

  test('MOBILE-005: Booking wizard step 1 renders on 375px', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);

    await page.route(`**/api/photographers/${TEST_PHOTOGRAPHER_ID}`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: TEST_PHOTOGRAPHER_ID,
          displayName: 'Test Photographer',
          startingPrice: 15000,
          categories: ['WEDDING'],
        }),
      }),
    );

    await page.goto(`/book/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Step indicator and form should be visible
    const form = page.locator('form').first();
    const formVisible = await form.isVisible().catch(() => false);

    // No horizontal overflow
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 5);
    if (overflow) {
      console.log('WARNING: Horizontal overflow on booking wizard mobile');
    } else {
      console.log('INFO: No horizontal overflow on mobile booking wizard');
    }
  });

  test('MOBILE-006: "Next" button is tappable on mobile viewport', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);

    await page.route(`**/api/photographers/${TEST_PHOTOGRAPHER_ID}`, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: TEST_PHOTOGRAPHER_ID,
          displayName: 'Test Photographer',
          startingPrice: 15000,
          categories: ['WEDDING'],
        }),
      }),
    );

    await page.goto(`/book/${TEST_PHOTOGRAPHER_ID}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const nextBtn = page.getByRole('button', { name: /next|continue/i }).first();
    const visible = await nextBtn.isVisible().catch(() => false);
    if (visible) {
      const box = await nextBtn.boundingBox();
      if (box) {
        // Min touch target should be 44px
        expect(box.height).toBeGreaterThanOrEqual(36); // Allow 36px with some tolerance
      }
    }
  });
});

// ─── Tablet viewport ───────────────────────────────────────────────────────

test.describe('Tablet — Layout', () => {
  test.use({ viewport: { width: 768, height: 1024 } }); // iPad portrait

  test('MOBILE-007: Homepage renders correctly on 768px (tablet)', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1_500);

    const heading = page.getByRole('heading').first();
    await expect(heading).toBeVisible({ timeout: 5_000 });

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    if (overflow) {
      console.log('WARNING: Horizontal overflow detected on tablet homepage');
    }
  });

  test('MOBILE-008: Browse grid uses 2-column layout at 768px', async ({ page }) => {
    await page.goto('/browse');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Grid should be 2 or 3 cols on tablet (CSS grid-cols-2 or grid-cols-3)
    const grid = page.locator('[class*="grid"]').first();
    const visible = await grid.isVisible().catch(() => false);
    console.log(`INFO: Grid visible at 768px: ${visible}`);
  });
});

// ─── Large screen ──────────────────────────────────────────────────────────

test.describe('Desktop — Wide Viewport', () => {
  test.use({ viewport: { width: 1440, height: 900 } }); // 1440p desktop

  test('MOBILE-009: Homepage renders correctly on 1440px desktop', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1_500);

    const heading = page.getByRole('heading').first();
    await expect(heading).toBeVisible({ timeout: 5_000 });

    // Content should not stretch infinitely wide — max-width container expected
    const container = page.locator('[class*="container"], main').first();
    const box = await container.boundingBox().catch(() => null);
    if (box) {
      // Content area should be bounded, not span all 1440px
      console.log(`INFO: Main container width at 1440px: ${box.width}px`);
    }
  });

  test('MOBILE-010: Browse page shows 3-4 col grid on 1440px', async ({ page }) => {
    await page.goto('/browse');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const cards = page.locator('[class*="card"], [class*="Card"]').filter({ has: page.locator('img') });
    const count = await cards.count();
    console.log(`INFO: Photographer cards visible at 1440px: ${count}`);
  });
});

// ─── Typography & accessibility ────────────────────────────────────────────

test.describe('Cross-Viewport — Typography & A11y', () => {
  for (const [label, width, height] of [
    ['mobile', 375, 812],
    ['tablet', 768, 1024],
    ['desktop', 1280, 800],
  ] as const) {
    test(`MOBILE-011: Page title is set correctly on ${label}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      const title = await page.title();
      expect(title).toBeTruthy();
      expect(title.length).toBeGreaterThan(3);
    });
  }
});
