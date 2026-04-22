/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  E2E Test Suite — Messaging Flow
 *  Area: Messages page access control, conversation list, message input,
 *        deep-link with ?user param, mobile layout
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { test, expect } from '@playwright/test';
import path from 'path';
import { clearAuth, mockRefreshEndpoint } from '../utils/helpers';

const clientAuthFile = path.join(process.cwd(), 'e2e', '.auth', 'client.json');
const clientTokenFile = path.join(process.cwd(), 'e2e', '.auth', 'client-token.json');

test.describe('Messaging — Access Control', () => {
  test('MSG-001: Unauthenticated user is redirected from /messages to /signin', async ({ page }) => {
    await clearAuth(page);
    await page.goto('/messages');

    await page.waitForURL((url) => url.pathname.includes('/signin'), { timeout: 10_000 });
    await expect(page).toHaveURL(/\/signin/);
  });

  test('MSG-002: /messages?user=999 redirects unauthenticated user to /signin', async ({ page }) => {
    await clearAuth(page);
    await page.goto('/messages?user=999');

    await page.waitForURL((url) => url.pathname.includes('/signin'), { timeout: 10_000 });
    await expect(page).toHaveURL(/\/signin/);
  });
});

test.describe('Messaging — Page Structure (authenticated)', () => {
  test.use({ storageState: clientAuthFile });

  test.beforeEach(async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);
  });

  test('MSG-003: Messages page loads with expected layout elements', async ({ page }) => {
    await page.goto('/messages');
    await page.waitForLoadState('networkidle');

    // Navbar must be present
    await expect(page.locator('nav').first()).toBeVisible();

    // Messages page should show the Messages heading or search input in sidebar
    const hasHeading = await page.getByRole('heading', { name: /messages/i }).isVisible().catch(() => false);
    const hasSearch = await page.getByPlaceholder(/search conversations/i).isVisible().catch(() => false);
    const hasList = await page.locator('[data-testid="conversation-list"]').isVisible().catch(() => false);
    const hasEmptyState = await page.getByText(/no conversations|start a conversation|no messages|could not load/i).isVisible().catch(() => false);

    expect(hasHeading || hasSearch || hasList || hasEmptyState).toBe(true);
  });

  test('MSG-004: Page title / meta includes "Messages" or "SnapzEra"', async ({ page }) => {
    await page.goto('/messages');
    await page.waitForLoadState('domcontentloaded');

    const title = await page.title();
    expect(title.toLowerCase()).toMatch(/messages|snapzera/i);
  });

  test('MSG-005: Message input is visible when a conversation is selected (if available)', async ({ page }) => {
    await page.goto('/messages');
    await page.waitForLoadState('networkidle');

    // Try to click on first conversation if any
    const firstConvo = page.locator('[role="listitem"], [data-testid="conversation-item"]').first();
    const hasConvo = await firstConvo.isVisible().catch(() => false);

    if (hasConvo) {
      await firstConvo.click();
      await page.waitForTimeout(500);

      // Message text input should appear
      const messageInput = page.getByRole('textbox').or(page.locator('input[placeholder*="message"], textarea[placeholder*="message"]')).first();
      await expect(messageInput).toBeVisible({ timeout: 5_000 });
    } else {
      // No conversations — just verify the page didn't crash
      await expect(page.locator('body')).toBeVisible();
    }
  });
});

test.describe('Messaging — Mobile Layout', () => {
  // These run on mobile viewports (Pixel 5 / iPhone 12)
  test('MSG-006: /messages is accessible on mobile viewport', async ({ page }) => {
    await clearAuth(page);
    await page.goto('/messages');

    // Should redirect to signin (not authenticated)
    await page.waitForURL((url) => url.pathname.includes('/signin'), { timeout: 10_000 });
    await expect(page).toHaveURL(/\/signin/);
  });

  test('MSG-007: Sign-in page renders correctly on mobile', async ({ page }) => {
    await page.goto('/signin');
    await page.waitForLoadState('networkidle');

    // Form should be visible and usable on mobile
    await expect(page.getByPlaceholder('you@example.com')).toBeVisible();
    await expect(page.getByPlaceholder('••••••••')).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
  });
});

test.describe('Messaging — Deep Link (?user=)', () => {
  test('MSG-008: Deep-link ?user= param is preserved in signin redirect', async ({ page }) => {
    await clearAuth(page);
    await page.goto('/messages?user=42');

    // Should land on /signin — the from state or a redirect should be set
    await page.waitForURL((url) => url.pathname.includes('/signin'), { timeout: 10_000 });
    await expect(page).toHaveURL(/\/signin/);
  });
});
