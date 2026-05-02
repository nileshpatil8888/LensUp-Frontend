import { type Page, type Locator, expect } from '@playwright/test';

/**
 * BasePage — shared utilities inherited by all Page Object classes.
 *
 * Convention:
 *  - Every method that waits for network is async and awaits networkidle.
 *  - Selectors prefer roles, labels, and text over CSS classes.
 *  - No hard-coded waits; use waitFor variants.
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ─── Navigation ──────────────────────────────────────────────────────────

  async goto(path: string = '/') {
    await this.page.goto(path);
    await this.page.waitForLoadState('networkidle');
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');
  }

  // ─── Toast helpers ────────────────────────────────────────────────────────

  /** Assert a Sonner toast containing `text` becomes visible. */
  async expectToast(text: string | RegExp, timeout = 8_000) {
    const toast = this.page
      .locator('[data-sonner-toaster]')
      .getByText(text)
      .or(this.page.locator('[role="status"]').getByText(text));
    await expect(toast.first()).toBeVisible({ timeout });
  }

  /** Assert no error toast is present after an action. */
  async expectNoErrorToast(timeout = 3_000) {
    const errorToast = this.page
      .locator('[data-sonner-toaster]')
      .getByText(/error|failed|invalid|something went wrong/i);
    await expect(errorToast).not.toBeVisible({ timeout });
  }

  // ─── Loading state helpers ────────────────────────────────────────────────

  /** Wait for all visible spinners to disappear. */
  async waitForSpinners() {
    await this.page.waitForFunction(
      () => document.querySelectorAll('.animate-spin').length === 0,
      { timeout: 15_000 },
    );
  }

  /** Wait until skeleton loaders are gone (shadcn skeleton class). */
  async waitForSkeletons() {
    await this.page.waitForFunction(
      () => document.querySelectorAll('[class*="skeleton"], [class*="Skeleton"]').length === 0,
      { timeout: 15_000 },
    );
  }

  // ─── Form helpers ─────────────────────────────────────────────────────────

  async fillInput(locator: Locator, value: string) {
    await locator.clear();
    await locator.fill(value);
  }

  // ─── Assertion helpers ────────────────────────────────────────────────────

  async expectUrl(pattern: string | RegExp) {
    await expect(this.page).toHaveURL(pattern);
  }

  async expectPageTitle(text: string | RegExp) {
    await expect(this.page).toHaveTitle(text);
  }

  async expectVisible(locator: Locator) {
    await expect(locator).toBeVisible();
  }

  async expectNotVisible(locator: Locator) {
    await expect(locator).not.toBeVisible();
  }

  // ─── Intercept helpers ────────────────────────────────────────────────────

  /**
   * Mock an API endpoint to return a fixed JSON response.
   * Call BEFORE navigating to the page.
   */
  async mockApi(urlPattern: string | RegExp, body: unknown, status = 200) {
    await this.page.route(urlPattern, (route) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
      }),
    );
  }

  /**
   * Mock an API endpoint to return an error.
   */
  async mockApiError(urlPattern: string | RegExp, status = 500, message = 'Internal Server Error') {
    await this.page.route(urlPattern, (route) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify({ error: message, status }),
      }),
    );
  }

  /**
   * Capture all requests matching a URL pattern for later assertion.
   */
  captureRequests(urlPattern: string | RegExp) {
    const captured: Array<{ url: string; method: string; body: string | null }> = [];
    this.page.on('request', (req) => {
      if (
        (typeof urlPattern === 'string' && req.url().includes(urlPattern)) ||
        (urlPattern instanceof RegExp && urlPattern.test(req.url()))
      ) {
        captured.push({ url: req.url(), method: req.method(), body: req.postData() });
      }
    });
    return captured;
  }

  // ─── Scroll helpers ───────────────────────────────────────────────────────

  async scrollToBottom() {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  async scrollToTop() {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }
}
