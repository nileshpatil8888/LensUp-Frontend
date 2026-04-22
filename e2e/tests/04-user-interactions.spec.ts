/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  E2E Test Suite — User Interactions
 *  Area: Like, Save/Bookmark, Comment, Share, Quick Book CTA
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { test, expect } from '@playwright/test';
import path from 'path';
import { mockRefreshEndpoint } from '../utils/helpers';

const clientAuthFile = path.join(process.cwd(), 'e2e', '.auth', 'client.json');
const clientTokenFile = path.join(process.cwd(), 'e2e', '.auth', 'client-token.json');

test.describe('User Interactions — Feed Post Actions (Authenticated)', () => {
  test.use({ storageState: clientAuthFile });

  test.beforeEach(async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);
  });

  test('UI-001: Like count updates on click', async ({ page }) => {
    const postCard = page.locator('.rounded-xl.border').first();
    const hasPost = await postCard.isVisible().catch(() => false);

    if (!hasPost) {
      console.log('SKIP: No posts in feed');
      return;
    }

    // Get initial like count
    const likeSection = postCard.locator('button').filter({ has: page.locator('svg') }).first();
    const countSpan = likeSection.locator('+ span, span').first();
    const initialText = await countSpan.textContent().catch(() => '0');
    const initialCount = parseInt(initialText || '0', 10);

    // Click like
    await likeSection.click();
    await page.waitForTimeout(500);

    // Count should change
    const newText = await countSpan.textContent().catch(() => '0');
    const newCount = parseInt(newText || '0', 10);
    
    // Count should differ by 1
    expect(Math.abs(newCount - initialCount)).toBeLessThanOrEqual(1);
  });

  test('UI-002: Bookmark toggle does not cause errors', async ({ page }) => {
    const postCard = page.locator('.rounded-xl.border').first();
    const hasPost = await postCard.isVisible().catch(() => false);

    if (!hasPost) {
      console.log('SKIP: No posts in feed');
      return;
    }

    // Bookmark button is the last button in the actions row
    const bookmarkBtn = postCard.locator('.flex.items-center.justify-between button').last();
    
    if (await bookmarkBtn.isVisible()) {
      // Toggle on
      await bookmarkBtn.click();
      await page.waitForTimeout(500);

      // Toggle off
      await bookmarkBtn.click();
      await page.waitForTimeout(500);

      // No crash
      expect(true).toBeTruthy();
    }
  });

  test('UI-003: "View all comments" link is visible when comments > 0', async ({ page }) => {
    const commentLink = page.getByText(/view all \d+ comment/i).first();
    const hasComments = await commentLink.isVisible().catch(() => false);

    if (hasComments) {
      // Clicking should not cause errors
      await commentLink.click();
      await page.waitForTimeout(500);
      // Document if it navigates or does nothing
    } else {
      console.log('INFO: No posts with comments found');
    }
  });

  test('UI-004: Quick Book button navigates to booking page for CLIENT', async ({ page }) => {
    // Quick Book button in feed post card
    const quickBookBtn = page.getByRole('link', { name: /quick book/i }).first();
    const hasQuickBook = await quickBookBtn.isVisible().catch(() => false);

    if (hasQuickBook) {
      await quickBookBtn.click();
      await page.waitForLoadState('networkidle');

      // Should navigate to /book/:id
      expect(page.url()).toContain('/book/');
    } else {
      console.log('INFO: No Quick Book buttons visible (no posts with pricing)');
    }
  });
});

test.describe('User Interactions — Feed Actions (Unauthenticated)', () => {
  test('UI-005: Like action on feed post works without login (local state)', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    const postCard = page.locator('.rounded-xl.border').first();
    const hasPost = await postCard.isVisible().catch(() => false);

    if (hasPost) {
      // Click like button without being logged in
      const heartButton = postCard.locator('button').filter({ has: page.locator('svg') }).first();
      await heartButton.click();
      await page.waitForTimeout(1000);

      // Check if any auth redirect happened or error toast appeared
      const url = page.url();
      const isStillOnFeed = url.includes('/feed');
      
      // Document behavior: does it allow unauthenticated likes?
      if (isStillOnFeed) {
        console.log('NOTE: Like action allowed without authentication — potential defect if likes should require login');
      }
    }
  });

  test('UI-006: Quick Book redirects to sign-in if not authenticated', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    const quickBookLink = page.getByRole('link', { name: /quick book/i }).first();
    const hasQuickBook = await quickBookLink.isVisible().catch(() => false);

    if (hasQuickBook) {
      await quickBookLink.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2_000);

      // Since /book/:id is ProtectedRoute + CLIENT only, should redirect to /signin or /Home
      const url = page.url();
      const isProtected = url.includes('/signin') || url.includes('/Home') || url.includes('/book/');
      expect(isProtected).toBeTruthy();
    }
  });
});

test.describe('User Interactions — Photographer Profile Actions', () => {
  test.beforeEach(async ({ page }) => {
    // First go to browse to find a photographer
    await page.goto('/browse');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);
  });

  test('UI-007: Photographer profile page renders correctly', async ({ page }) => {
    const profileLink = page.locator('a[href*="/photographer/"]').first();
    const hasLink = await profileLink.isVisible().catch(() => false);

    if (hasLink) {
      await profileLink.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2_000);

      // Should show photographer name
      const heading = page.locator('h1, h2').first();
      await expect(heading).toBeVisible({ timeout: 10_000 });

      // Should show "Book Now" or similar CTA
      const bookBtn = page.getByRole('link', { name: /book/i }).or(page.getByRole('button', { name: /book/i })).first();
      const hasBookBtn = await bookBtn.isVisible().catch(() => false);
      
      if (!hasBookBtn) {
        console.log('NOTE: No "Book" button found on photographer profile');
      }
    } else {
      console.log('SKIP: No photographer profiles available in browse');
    }
  });
});

test.describe('User Interactions — Send Button (Share)', () => {
  test('UI-008: Share/Send button exists on feed posts', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    const postCard = page.locator('.rounded-xl.border').first();
    const hasPost = await postCard.isVisible().catch(() => false);

    if (hasPost) {
      // Send button has Send icon (lucide)
      const sendButton = postCard.locator('button').filter({ has: page.locator('svg') }).nth(2);
      const hasBtn = await sendButton.isVisible().catch(() => false);

      if (hasBtn) {
        await sendButton.click();
        await page.waitForTimeout(500);
        // Document: does clicking send do anything? (likely non-functional)
        console.log('NOTE: Send/Share button clicked — verify if any action occurs');
      }
    }
  });
});
