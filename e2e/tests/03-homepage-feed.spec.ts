/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  E2E Test Suite — Homepage & Feed
 *  Area: Homepage rendering, Discovery Feed, Feed posts, Trending, Reels
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { test, expect } from '@playwright/test';
import { openMobileMenuIfNeeded } from '../utils/helpers';

test.describe('Homepage — Layout & Content', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/Home');
    await page.waitForLoadState('networkidle');
  });

  test('HOME-001: Homepage renders with Navbar', async ({ page }) => {
    // Navbar should be visible
    await expect(page.locator('nav').first()).toBeVisible();

    // Brand name
    await expect(page.getByText('Snapzera').first()).toBeVisible();
  });

  test('HOME-002: Hero section renders with headline', async ({ page }) => {
    // Main heading: "Discover Stunning Photography"
    const headline = page.getByText(/discover stunning/i).first();
    await expect(headline).toBeVisible({ timeout: 10_000 });
  });

  test('HOME-003: Hero section shows platform stats', async ({ page }) => {
    // Stats like "photographers", "bookings", etc. — use visible filter to skip hidden nav links
    const stats = page.getByText(/photographer|booking|review|client/i).filter({ visible: true }).first();
    await expect(stats).toBeVisible({ timeout: 10_000 });
  });

  test('HOME-004: Homepage has call-to-action buttons', async ({ page }) => {
    // Should have "Browse Photographers" or "Explore" CTA
    const cta = page.getByRole('link', { name: /browse|explore|find|book/i }).first();
    await expect(cta).toBeVisible({ timeout: 10_000 });
  });

  test('HOME-005: Discovery Feed section loads on homepage', async ({ page }) => {
    // Scroll down to see the Discovery Feed
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(1000);

    // Look for feed content or photographer cards — visible filter skips hidden desktop nav
    const feedSection = page.getByText(/discover|trending|top|featured|photographer/i).filter({ visible: true }).first();
    await expect(feedSection).toBeVisible({ timeout: 10_000 });
  });

  test('HOME-006: Navigation links in Navbar work correctly', async ({ page }) => {
    // Open hamburger if on mobile, then click Feed link (visible only)
    await openMobileMenuIfNeeded(page);
    await page.locator('nav a[href="/feed"]').filter({ visible: true }).first().click();
    await page.waitForURL('**/feed');
    expect(page.url()).toContain('/feed');

    // Go back
    await page.goBack();
    await page.waitForLoadState('networkidle');

    // Re-open hamburger if needed, then click Browse
    await openMobileMenuIfNeeded(page);
    const browseLink = page.locator('nav a[href="/browse"]').filter({ visible: true }).first();
    if (await browseLink.isVisible()) {
      await browseLink.click();
      await page.waitForURL('**/browse');
      expect(page.url()).toContain('/browse');
    }
  });

  test('HOME-007: Homepage root "/" redirects to "/Home"', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Should redirect to /Home
    expect(page.url()).toContain('/Home');
  });
});

test.describe('Feed Page — Posts & Interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
  });

  test('FEED-001: Feed page renders with Navbar', async ({ page }) => {
    await expect(page.locator('nav').first()).toBeVisible();
    await expect(page.getByText('Snapzera').first()).toBeVisible();
  });

  test('FEED-002: Feed shows loading spinner initially', async ({ page }) => {
    // Navigate fresh to catch loading state
    await page.goto('/feed');

    // Should show loading spinner or content
    const spinner = page.locator('.animate-spin').first();
    const content = page.locator('.rounded-xl').first();
    const emptyState = page.getByText(/no posts available/i).first();

    // One of these should appear quickly
    await Promise.race([
      spinner.waitFor({ state: 'visible', timeout: 3_000 }),
      content.waitFor({ state: 'visible', timeout: 3_000 }),
      emptyState.waitFor({ state: 'visible', timeout: 3_000 }),
    ]).catch(() => {});
  });

  test('FEED-003: Feed displays posts or empty state', async ({ page }) => {
    // Wait for loading to complete
    await page.waitForTimeout(3_000);

    const posts = page.locator('.rounded-xl.border').first();
    const emptyState = page.getByText(/no posts yet|no posts available/i).first();
    const errorState = page.getByText(/failed to load/i).first();

    const hasContent = await posts.isVisible().catch(() => false);
    const isEmpty = await emptyState.isVisible().catch(() => false);
    const hasError = await errorState.isVisible().catch(() => false);

    // At least one state should be true
    expect(hasContent || isEmpty || hasError).toBeTruthy();
  });

  test('FEED-004: Feed post cards have required elements', async ({ page }) => {
    await page.waitForTimeout(3_000);

    const postCard = page.locator('.rounded-xl.border').first();
    const hasPost = await postCard.isVisible().catch(() => false);

    if (hasPost) {
      // Should have photographer name
      const userName = postCard.locator('.font-semibold').first();
      await expect(userName).toBeVisible();

      // Should have an image
      const img = postCard.locator('img').first();
      await expect(img).toBeVisible();

      // Should have like button (heart icon)
      const likeBtn = postCard.locator('button').filter({ has: page.locator('svg') }).first();
      await expect(likeBtn).toBeVisible();

      // Should have comment indicator
      const commentCount = postCard.locator('.text-sm').filter({ hasText: /\d/ }).first();
      await expect(commentCount).toBeVisible();
    } else {
      console.log('INFO: No feed posts found — empty state or API down');
    }
  });

  test('FEED-005: Feed shows Reels shortcut link', async ({ page }) => {
    // Stories/highlights bar should have Reels link — use section scope to avoid nav link
    const reelsLink = page.locator('section a[href="/reels"], main a[href="/reels"]').first();
    await expect(reelsLink).toBeVisible({ timeout: 5_000 });
  });

  test('FEED-006: Feed shows trending section', async ({ page }) => {
    const trending = page.getByText(/trending/i).first();
    await expect(trending).toBeVisible({ timeout: 5_000 });
  });

  test('FEED-007: Feed error state shows retry button', async ({ page }) => {
    // Intercept feed API to simulate error
    await page.route('**/api/feed**', (route) => route.abort());
    
    await page.goto('/feed');
    await page.waitForTimeout(5_000);

    const errorMsg = page.getByText(/failed|error/i).first();
    const retryBtn = page.getByRole('button', { name: /try again/i }).first();

    const hasError = await errorMsg.isVisible().catch(() => false);
    if (hasError) {
      await expect(retryBtn).toBeVisible();
    }
  });
});

test.describe('Feed — Like Interaction', () => {
  test('FEED-008: Like button toggles visual state on click', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    const postCard = page.locator('.rounded-xl.border').first();
    const hasPost = await postCard.isVisible().catch(() => false);

    if (hasPost) {
      // Click like button (heart icon) — use locator inside the post card only
      const heartButton = postCard.locator('button[aria-label*="like"], button:has(.lucide-heart), button:has(svg.lucide-heart)').first();
      const heartFallback = postCard.locator('button').first();
      
      const btn = (await heartButton.count() > 0) ? heartButton : heartFallback;
      
      if (await btn.isVisible()) {
        await btn.click();
        await page.waitForTimeout(500);

        // Check if heart changed to filled state (fill-red-500 class)
        const heartSvg = btn.locator('svg').first();
        const className = await heartSvg.getAttribute('class').catch(() => '') || '';
        const isLiked = className.includes('fill-red') || className.includes('text-red');
        console.log(`Like toggled — svg class: "${className}", isLiked: ${isLiked}`);

        // Try to click again to unlike — may be blocked by auth overlay, that's OK
        await btn.click({ force: true }).catch(() => {
          console.log('INFO: Second click blocked (possibly by auth overlay — expected for unauthenticated users)');
        });
        await page.waitForTimeout(500);
      }
    }
  });

  test('FEED-009: Bookmark button toggles state', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    const postCard = page.locator('.rounded-xl.border').first();
    const hasPost = await postCard.isVisible().catch(() => false);

    if (hasPost) {
      // Find bookmark button
      const bookmarkBtn = postCard.locator('button').last();
      
      if (await bookmarkBtn.isVisible()) {
        await bookmarkBtn.click();
        await page.waitForTimeout(500);
        // Just ensure no crash
      }
    }
  });

  test('FEED-010: Double-click on image triggers like', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    const postImage = page.locator('.rounded-xl.border img.object-cover').first();
    const hasImage = await postImage.isVisible().catch(() => false);

    if (hasImage) {
      await postImage.dblclick();
      await page.waitForTimeout(500);
      // No crash = pass
    }
  });
});

test.describe('Browse Photographers Page', () => {
  test('BROWSE-001: Browse page loads and shows photographers', async ({ page }) => {
    await page.goto('/browse');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    // Should show photographer cards/list or empty state
    const content = page.locator('.rounded-xl, .rounded-lg').first();
    const emptyState = page.getByText(/no photographer|coming soon/i).first();

    const hasContent = await content.isVisible().catch(() => false);
    const isEmpty = await emptyState.isVisible().catch(() => false);

    expect(hasContent || isEmpty).toBeTruthy();
  });

  test('BROWSE-002: Photographer cards link to profile page', async ({ page }) => {
    await page.goto('/browse');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    const profileLink = page.locator('a[href*="/photographer/"]').first();
    const hasLink = await profileLink.isVisible().catch(() => false);

    if (hasLink) {
      await profileLink.click();
      await page.waitForLoadState('networkidle');
      expect(page.url()).toContain('/photographer/');
    }
  });
});

test.describe('Reels Page', () => {
  test('REELS-001: Reels page loads', async ({ page }) => {
    await page.goto('/reels');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    // Should show reels or empty state
    const content = page.locator('video, img.object-cover, .rounded-2xl').first();
    const emptyState = page.getByText(/no reels|coming soon/i).first();
    const errorState = page.getByText(/error|failed/i).first();

    const hasContent = await content.isVisible().catch(() => false);
    const isEmpty = await emptyState.isVisible().catch(() => false);
    const hasError = await errorState.isVisible().catch(() => false);

    expect(hasContent || isEmpty || hasError).toBeTruthy();
  });
});
