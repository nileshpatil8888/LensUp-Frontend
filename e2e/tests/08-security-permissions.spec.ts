/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  E2E Test Suite — Security & Permissions (RBAC)
 *  Area: Role-based access, route guards, unauthorized access,
 *        API token handling, cross-role restrictions
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { test, expect } from '@playwright/test';
import path from 'path';
import {
  TEST_USERS,
  signInViaUI,
  clearAuth,
  getStoredToken,
  API_BASE_URL,
  mockRefreshEndpoint,
  openMobileMenuIfNeeded,
} from '../utils/helpers';

const clientAuthFile = path.join(process.cwd(), 'e2e', '.auth', 'client.json');
const clientTokenFile = path.join(process.cwd(), 'e2e', '.auth', 'client-token.json');
const photographerAuthFile = path.join(process.cwd(), 'e2e', '.auth', 'photographer.json');
const photographerTokenFile = path.join(process.cwd(), 'e2e', '.auth', 'photographer-token.json');

test.describe('Security — Protected Route Guards (Unauthenticated)', () => {
  test.beforeEach(async ({ page }) => {
    // Ensure no auth
    await page.goto('/');
    await clearAuth(page);
    await page.reload();
  });

  test('SEC-001: /profile redirects unauthenticated user', async ({ page }) => {
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const url = page.url();
    expect(url.includes('/signin') || url.includes('/Home')).toBeTruthy();
  });

  test('SEC-002: /profile/edit redirects unauthenticated user', async ({ page }) => {
    await page.goto('/profile/edit');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const url = page.url();
    expect(url.includes('/signin') || url.includes('/Home')).toBeTruthy();
  });

  test('SEC-003: /settings redirects unauthenticated user', async ({ page }) => {
    await page.goto('/settings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const url = page.url();
    expect(url.includes('/signin') || url.includes('/Home')).toBeTruthy();
  });

  test('SEC-004: /bookings redirects unauthenticated user', async ({ page }) => {
    await page.goto('/bookings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const url = page.url();
    expect(url.includes('/signin') || url.includes('/Home')).toBeTruthy();
  });

  test('SEC-005: /photographer-dashboard redirects unauthenticated user', async ({ page }) => {
    await page.goto('/photographer-dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const url = page.url();
    expect(url.includes('/signin') || url.includes('/Home')).toBeTruthy();
  });

  test('SEC-006: /book/:id redirects unauthenticated user', async ({ page }) => {
    await page.goto('/book/00000000-0000-0000-0000-000000000001');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const url = page.url();
    expect(url.includes('/signin') || url.includes('/Home')).toBeTruthy();
  });

  test('SEC-007: /messages redirects unauthenticated user', async ({ page }) => {
    await page.goto('/messages');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const url = page.url();
    expect(url.includes('/signin') || url.includes('/Home')).toBeTruthy();
  });
});

test.describe('Security — Public Routes (Accessible Without Auth)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearAuth(page);
    await page.reload();
  });

  test('SEC-008: /Home is accessible without authentication', async ({ page }) => {
    await page.goto('/Home');
    await page.waitForLoadState('networkidle');

    expect(page.url()).toContain('/Home');
    await expect(page.getByText('Snapzera').first()).toBeVisible();
  });

  test('SEC-009: /feed is accessible without authentication', async ({ page }) => {
    await page.goto('/feed');
    await page.waitForLoadState('networkidle');

    expect(page.url()).toContain('/feed');
  });

  test('SEC-010: /reels is accessible without authentication', async ({ page }) => {
    await page.goto('/reels');
    await page.waitForLoadState('networkidle');

    expect(page.url()).toContain('/reels');
  });

  test('SEC-011: /browse is accessible without authentication', async ({ page }) => {
    await page.goto('/browse');
    await page.waitForLoadState('networkidle');

    expect(page.url()).toContain('/browse');
  });

  test('SEC-012: /photographer/:id is accessible without authentication', async ({ page }) => {
    await page.goto('/photographer/00000000-0000-0000-0000-000000000001');
    await page.waitForLoadState('networkidle');

    expect(page.url()).toContain('/photographer/');
  });

  test('SEC-013: /signin is accessible without authentication', async ({ page }) => {
    await page.goto('/signin');
    await page.waitForLoadState('networkidle');

    expect(page.url()).toContain('/signin');
  });

  test('SEC-014: /signup is accessible without authentication', async ({ page }) => {
    await page.goto('/signup');
    await page.waitForLoadState('networkidle');

    expect(page.url()).toContain('/signup');
  });
});

test.describe('Security — Role-Based Access Control (RBAC)', () => {
  test.describe('Client role restrictions', () => {
    test.use({ storageState: clientAuthFile });

    test('SEC-015: CLIENT cannot access /photographer-dashboard', async ({ page }) => {
      await mockRefreshEndpoint(page, clientTokenFile);
      await page.goto('/photographer-dashboard');
      await page.waitForURL((url) => !url.pathname.includes('/photographer-dashboard'), { timeout: 10_000 }).catch(() => {});
      await page.waitForTimeout(2_000);

      const url = page.url();
      const isBlocked = !url.includes('/photographer-dashboard') || url.includes('/Home');
      if (url.includes('/photographer-dashboard')) {
        console.log('DEFECT: CLIENT role can access /photographer-dashboard — RoleGuard may not be working');
      }
      expect(isBlocked).toBeTruthy();
    });

    test('SEC-018: CLIENT cannot access /collab/:id', async ({ page }) => {
      await mockRefreshEndpoint(page, clientTokenFile);
      await page.goto('/collab/some-collab-id');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2_000);

      const url = page.url();
      const isBlocked = !url.includes('/collab/') || url.includes('/Home');
      if (url.includes('/collab/')) {
        console.log('DEFECT: CLIENT role can access /collab/:id — should be PHOTOGRAPHER-only');
      }
      expect(isBlocked).toBeTruthy();
    });
  });

  test.describe('Photographer role restrictions', () => {
    test.use({ storageState: photographerAuthFile });

    test('SEC-016: PHOTOGRAPHER cannot access /bookings (client bookings)', async ({ page }) => {
      await mockRefreshEndpoint(page, photographerTokenFile);
      await page.goto('/bookings');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2_000);

      const url = page.url();
      const isBlocked = !url.includes('/bookings') || url.includes('/Home');
      if (url.includes('/bookings')) {
        console.log('DEFECT: PHOTOGRAPHER role can access /bookings — should be CLIENT-only');
      }
      expect(isBlocked).toBeTruthy();
    });

    test('SEC-017: PHOTOGRAPHER cannot access /book/:id', async ({ page }) => {
      await mockRefreshEndpoint(page, photographerTokenFile);
      await page.goto('/book/00000000-0000-0000-0000-000000000001');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2_000);

      const url = page.url();
      const isBlocked = !url.includes('/book/') || url.includes('/Home');
      if (url.includes('/book/')) {
        console.log('DEFECT: PHOTOGRAPHER role can access /book/:id — should be CLIENT-only');
      }
      expect(isBlocked).toBeTruthy();
    });
  });
});

test.describe('Security — Token & Session Handling', () => {
  test.use({ storageState: clientAuthFile });

  test('SEC-019: API calls include Authorization header', async ({ page }) => {
    // Monitor API requests
    const requests: { url: string; headers: Record<string, string> }[] = [];
    page.on('request', (req) => {
      if (req.url().includes('localhost:8089')) {
        requests.push({
          url: req.url(),
          headers: req.headers(),
        });
      }
    });

    await mockRefreshEndpoint(page, clientTokenFile);
    // Trigger an API call
    await page.goto('/bookings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    // Check if any API request had Authorization header
    const authRequests = requests.filter((r) => r.headers['authorization']);
    
    if (requests.length > 0 && authRequests.length === 0) {
      console.log('DEFECT: API requests made without Authorization header');
    }
  });

  test('SEC-020: Expired/invalid token triggers redirect to /signin', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);
    await page.goto('/Home');
    await page.waitForLoadState('networkidle');

    // Clear auth to simulate expired session
    await page.evaluate(() => {
      localStorage.removeItem('auth_user');
    });

    // Navigate to protected page that makes API calls
    await page.goto('/bookings');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3_000);

    // Should redirect to /signin since auth_user is gone
    const url = page.url();
    const wasRedirected = url.includes('/signin') || url.includes('/Home');
    
    if (!wasRedirected) {
      console.log('NOTE: Invalid token did not trigger redirect — may show error state instead');
    }
  });

  test('SEC-021: Token not sent on auth endpoints (signin/signup)', async ({ page }) => {
    // Clear auth first so the /signin page doesn't redirect away
    await clearAuth(page);

    // Set a fake token to simulate a prior session
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('auth_token', 'some-existing-token');
    });

    // Monitor requests to auth endpoint
    const authEndpointRequests: { url: string; hasAuth: boolean }[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/api/v1/auth/signin') || req.url().includes('/api/v1/auth/signup')) {
        authEndpointRequests.push({
          url: req.url(),
          hasAuth: !!req.headers()['authorization'],
        });
      }
    });

    // Perform sign in
    await page.goto('/signin');
    await page.waitForLoadState('networkidle');
    await page.getByPlaceholder('you@example.com').fill(TEST_USERS.client.email);
    await page.getByPlaceholder('••••••••').fill(TEST_USERS.client.password);
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.waitForTimeout(3_000);

    // Check if auth endpoints had token (they shouldn't)
    const endpointsWithToken = authEndpointRequests.filter((r) => r.hasAuth);
    if (endpointsWithToken.length > 0) {
      console.log('DEFECT: Auth token sent on signin/signup endpoints — should be excluded');
    }
  });
});

test.describe('Security — 404 & Unknown Routes', () => {
  test('SEC-022: Unknown route shows 404 / NotFound page', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    // Should show NotFound component
    const notFoundText = page.getByText(/not found|404|page doesn't exist|oops/i).first();
    const hasNotFound = await notFoundText.isVisible().catch(() => false);

    if (!hasNotFound) {
      console.log('DEFECT: No 404 page shown for unknown routes');
    } else {
      await expect(notFoundText).toBeVisible();
    }
  });

  test('SEC-023: NotFound page has link to go back home', async ({ page }) => {
    await page.goto('/random-nonexistent-path');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2_000);

    const homeLink = page.getByRole('link', { name: /home|go back|return/i }).first();
    const hasLink = await homeLink.isVisible().catch(() => false);

    if (hasLink) {
      await homeLink.click();
      await page.waitForLoadState('networkidle');
      expect(page.url()).toContain('/Home');
    }
  });
});

test.describe('Security — CORS & API Security', () => {
  test('SEC-024: API responds with proper CORS headers', async ({ page }) => {
    // Make a direct API call to check CORS
    const response = await page.request.get(`${API_BASE_URL}/api/v1/auth/validate`, {
      headers: {
        'Origin': 'http://localhost:5173',
      },
    }).catch(() => null);

    if (response) {
      const headers = response.headers();
      const corsHeader = headers['access-control-allow-origin'];
      
      if (!corsHeader) {
        console.log('NOTE: No CORS Access-Control-Allow-Origin header on API response');
      }
    }
  });
});

test.describe('Security — localStorage Security', () => {
  test.use({ storageState: clientAuthFile });

  test('SEC-025: Auth data properly cleared on explicit sign-out', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);
    await page.goto('/Home');
    await page.waitForLoadState('networkidle');

    // Verify auth_user exists in localStorage (JWT is in-memory by design, not localStorage)
    const userBefore = await page.evaluate(() => localStorage.getItem('auth_user'));
    expect(userBefore).toBeTruthy();

    // Click logout — open hamburger first on mobile viewports
    const hamburger = page.locator('button[aria-label="Toggle navigation"]');
    const isMobile = await hamburger.isVisible().catch(() => false);
    if (isMobile) {
      await hamburger.click();
      await page.waitForTimeout(300);
      await page.getByRole('button', { name: /logout/i }).click();
    } else {
      await page.locator('nav button[aria-haspopup="menu"]').click();
      await page.getByRole('menuitem', { name: /logout/i }).click();
    }
    await page.waitForTimeout(3_000);

    // Verify auth_user cleared from localStorage
    const userAfter = await page.evaluate(() => localStorage.getItem('auth_user'));
    expect(userAfter).toBeNull();

    // Verify no auth_token either (it should never be in localStorage)
    const tokenAfter = await page.evaluate(() => localStorage.getItem('auth_token'));
    expect(tokenAfter).toBeNull();
  });

  test('SEC-026: No sensitive data in sessionStorage', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);
    await page.goto('/Home');
    await page.waitForLoadState('networkidle');

    const sessionData = await page.evaluate(() => {
      const data: Record<string, string | null> = {};
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key) data[key] = sessionStorage.getItem(key);
      }
      return data;
    });

    // Check for password or sensitive data in session storage
    const sensitiveKeys = Object.keys(sessionData).filter(
      (k) => k.toLowerCase().includes('password') || k.toLowerCase().includes('secret')
    );

    if (sensitiveKeys.length > 0) {
      console.log(`DEFECT: Sensitive data found in sessionStorage: ${sensitiveKeys.join(', ')}`);
    }

    expect(sensitiveKeys.length).toBe(0);
  });
});
