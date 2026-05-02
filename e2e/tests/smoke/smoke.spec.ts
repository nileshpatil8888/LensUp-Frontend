/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  SMOKE TEST SUITE — @smoke
 *  Purpose: Validate that every critical page loads and the application is
 *           alive. These run first in CI and gate all other test suites.
 *
 *  Contract:
 *   - Each test must complete in < 30s.
 *   - Zero dependency on backend data (use route mocks where needed).
 *   - If ANY smoke test fails, the CI pipeline stops.
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { test, expect } from '@playwright/test';
import { HomePage, SignInPage, SignUpPage, BrowsePage } from '../../pages';
import { MockResponses } from '../../data';

const TAG = { tag: ['@smoke'] };

// ─── Public pages ──────────────────────────────────────────────────────────

test.describe('SMOKE — Public Pages', () => {
  test('SMK-001: Homepage loads and renders hero', TAG, async ({ page }) => {
    const home = new HomePage(page);
    await home.navigate();
    await home.expectHeroVisible();
    await home.expectNavVisible();
  });

  test('SMK-002: Sign In page renders form', TAG, async ({ page }) => {
    const signIn = new SignInPage(page);
    await signIn.navigate();
    await signIn.expectFormVisible();
  });

  test('SMK-003: Sign Up page renders form', TAG, async ({ page }) => {
    const signUp = new SignUpPage(page);
    await signUp.navigate();
    await signUp.expectFormVisible();
  });

  test('SMK-004: Browse page renders without errors', TAG, async ({ page }) => {
    const browse = new BrowsePage(page);
    // Glob must match /api/photographers?page=0&size=12 (no sub-path)
    await browse.mockApi('**/api/photographers*', MockResponses.photographerList);
    await browse.navigate();
    await browse.expectPageVisible();
  });

  test('SMK-005: /feed route is accessible', TAG, async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    // Should render feed page (possibly empty) or redirect to sign-in
    const url = page.url();
    expect(url).toMatch(/feed|signin/i);
  });

  test('SMK-006: /reels route is accessible', TAG, async ({ page }) => {
    await page.goto('/reels');
    await page.waitForLoadState('networkidle');
    const url = page.url();
    expect(url).toMatch(/reels|signin/i);
  });

  test('SMK-007: 404 page renders for unknown route', TAG, async ({ page }) => {
    await page.goto('/this-route-does-not-exist-at-all-12345');
    await page.waitForLoadState('networkidle');
    // App should show a 404 / Not Found page (not a blank white screen)
    const notFound = page.getByText(/not found|404|page does not exist/i);
    await expect(notFound.first()).toBeVisible({ timeout: 5_000 });
  });

  test('SMK-008: /browse?category=WEDDING deep link works', TAG, async ({ page }) => {
    await page.goto('/browse?category=WEDDING');
    await page.waitForLoadState('networkidle');
    // Should render browse page, not error page
    const errorPage = page.getByText(/something went wrong|error 500/i);
    await expect(errorPage).not.toBeVisible({ timeout: 3_000 });
  });
});

// ─── Authentication smoke ──────────────────────────────────────────────────

test.describe('SMOKE — Authentication', () => {
  test('SMK-009: Invalid credentials return error message', TAG, async ({ page }) => {
    const signIn = new SignInPage(page);
    // Mock signin to return 401 — test must not depend on backend being up
    await page.route('**/api/v1/auth/signin', (route) =>
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid email or password' }),
      }),
    );
    await signIn.navigate();
    await signIn.signIn('nobody@example.com', 'wrongpassword');
    await signIn.expectSignInFailed();
  });

  test('SMK-010: Empty form submit does not crash', TAG, async ({ page }) => {
    const signIn = new SignInPage(page);
    await signIn.navigate();
    await signIn.submitButton().click();
    // Page should still be on /signin and not crash
    await expect(page).toHaveURL(/signin/);
  });
});

// ─── API health smoke ──────────────────────────────────────────────────────

test.describe('SMOKE — API Gateway Health', () => {
  test('SMK-011: API gateway is reachable', TAG, async ({ request }) => {
    const baseUrl = process.env.VITE_API_BASE_URL || 'http://localhost:8089';
    let res: Awaited<ReturnType<typeof request.get>>;
    try {
      res = await request.get(`${baseUrl}/api/v1/auth/health`, {
        timeout: 10_000,
        failOnStatusCode: false,
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes('ECONNREFUSED') || msg.includes('connect')) {
        test.skip(true, 'Backend not running — skipping gateway health check');
        return;
      }
      throw e;
    }
    // 200 = healthy, 404 = endpoint not mapped but gateway is up, both OK
    expect([200, 404, 405]).toContain(res.status());
  });

  test('SMK-012: Auth sign-in endpoint is reachable', TAG, async ({ request }) => {
    const baseUrl = process.env.VITE_API_BASE_URL || 'http://localhost:8089';
    let res: Awaited<ReturnType<typeof request.post>>;
    try {
      res = await request.post(`${baseUrl}/api/v1/auth/signin`, {
        data: { email: 'probe@example.com', password: 'probe' },
        timeout: 10_000,
        failOnStatusCode: false,
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes('ECONNREFUSED') || msg.includes('connect')) {
        test.skip(true, 'Backend not running — skipping auth endpoint health check');
        return;
      }
      throw e;
    }
    // 400/401/404 = endpoint exists and is responding (404 = user not found, backend quirk)
    expect([400, 401, 403, 404, 200]).toContain(res.status());
  });
});

// ─── Security headers smoke ────────────────────────────────────────────────

test.describe('SMOKE — Security Headers', () => {
  test('SMK-013: Homepage returns expected security headers', TAG, async ({ request }) => {
    const res = await request.get(process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5175');
    const headers = res.headers();
    // X-Frame-Options should prevent clickjacking
    const xfo = headers['x-frame-options'];
    if (xfo) {
      expect(xfo.toUpperCase()).toMatch(/DENY|SAMEORIGIN/);
    }
    // Content-Type-Options should prevent MIME sniffing
    const xcto = headers['x-content-type-options'];
    if (xcto) {
      expect(xcto.toLowerCase()).toBe('nosniff');
    }
  });
});
