import { Page } from '@playwright/test';

/**
 * Test user credentials for E2E tests.
 * These must match existing users in the backend database.
 * Verified users in snapzera DB (Docker container snapzera-postgres):
 *   testclient@snapzera.com  (id=19, CLIENT, active)
 *   testphoto@snapzera.com   (id=20, PHOTOGRAPHER, active, photographerUUID=771f37ee-...)
 *   testadmin@snapzera.com   (id=22, ADMIN, active)
 */
export const TEST_USERS = {
  client: {
    email: 'testclient@snapzera.com',
    password: 'Test@1234',
    firstName: 'Test',
    lastName: 'Client',
    role: 'CLIENT' as const,
  },
  photographer: {
    email: 'testphoto@snapzera.com',
    password: 'Test@1234',
    firstName: 'Test',
    lastName: 'Photo',
    role: 'PHOTOGRAPHER' as const,
  },
  /** For signup tests – use a unique email each run */
  newUser: {
    email: `e2e_${Date.now()}@snapzera.com`,
    password: 'Test@1234',
    firstName: 'E2E',
    lastName: 'User',
  },
};

/**
 * Helper: perform sign-in via the UI.
 * Returns after the post-login redirect completes.
 */
export async function signInViaUI(
  page: Page,
  email: string,
  password: string,
): Promise<void> {
  await page.goto('/signin');
  await page.waitForLoadState('networkidle');

  await page.getByPlaceholder('you@example.com').fill(email);
  await page.getByPlaceholder('••••••••').fill(password);
  await page.getByRole('button', { name: /sign in/i }).click();

  // Wait for navigation away from /signin
  await page.waitForURL((url) => !url.pathname.includes('/signin'), { timeout: 15_000 });
}

/**
 * Helper: perform sign-in by injecting auth tokens directly into localStorage.
 * Much faster than going through the UI each time.
 * Requires the API to be running.
 *
 * IMPORTANT: The app stores the JWT access token in-memory (tokenStore), NOT localStorage.
 * Only auth_user metadata is stored in localStorage. After page.goto('/'), AuthContext
 * calls silentRefresh (using the HttpOnly refresh cookie set by this API call) to
 * restore the in-memory token.
 */
export async function signInViaAPI(
  page: Page,
  email: string,
  password: string,
): Promise<{ token: string; user: Record<string, unknown> }> {
  const response = await page.request.post('http://localhost:8089/api/v1/auth/signin', {
    data: { email, password },
  });

  if (!response.ok()) {
    throw new Error(`API sign-in failed: ${response.status()} ${await response.text()}`);
  }

  const data = await response.json();

  const userPayload = {
    userId: data.userId,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    role: data.role,
  };

  // Navigate to app and inject auth_user into localStorage so AuthContext can read it.
  // The HttpOnly refresh cookie was set by the page.request.post above and is shared
  // with the browser context, so silentRefresh will succeed on reload.
  await page.goto('/');
  await page.evaluate(
    (user) => {
      // auth_user is what the app reads from localStorage for user metadata
      localStorage.setItem('auth_user', JSON.stringify(user));
    },
    userPayload,
  );

  // Reload so AuthContext's initAuth picks up auth_user and runs silentRefresh
  await page.reload();
  await page.waitForLoadState('networkidle');

  return { token: data.token, user: data };
}

/**
 * Helper: clear auth state from localStorage.
 * Navigates to the app root first to ensure localStorage is accessible.
 */
export async function clearAuth(page: Page): Promise<void> {
  try {
    // Ensure we're on the app domain before accessing localStorage
    const currentUrl = page.url();
    if (!currentUrl.startsWith('http://localhost:5175') && !currentUrl.startsWith('http://localhost:5173')) {
      await page.goto('/');
    }
    await page.evaluate(() => {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
    });
  } catch {
    // If we can't access localStorage (e.g., about:blank), just navigate to app root
    try {
      await page.goto('/');
      await page.evaluate(() => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
      });
    } catch {
      // Ignore — test will handle auth state naturally
    }
  }
}

/**
 * Helper: sign up a new user via the UI.
 */
export async function signUpViaUI(
  page: Page,
  opts: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: 'CLIENT' | 'PHOTOGRAPHER';
  },
): Promise<void> {
  await page.goto('/signup');
  await page.waitForLoadState('networkidle');

  // Select role
  const roleButton = opts.role === 'CLIENT'
    ? page.locator('button:has-text("Client"):not(:has-text("Hiring"))').first()
    : page.locator('button:has-text("Photographer"):not(:has-text("Showcasing"))').first();
  await roleButton.click();

  await page.getByPlaceholder('John').fill(opts.firstName);
  await page.getByPlaceholder('Doe').fill(opts.lastName);
  await page.getByPlaceholder('you@example.com').fill(opts.email);
  await page.getByPlaceholder('Min 8 characters').fill(opts.password);

  await page.getByRole('button', { name: /create account/i }).click();

  // Wait for redirect
  await page.waitForURL((url) => !url.pathname.includes('/signup'), { timeout: 15_000 });
}

/**
 * Helper: wait for any toast notification.
 */
export async function waitForToast(page: Page, textMatch?: string | RegExp): Promise<string> {
  const toastSelector = textMatch
    ? page.locator('[data-sonner-toast]', { hasText: textMatch }).first()
    : page.locator('[data-sonner-toast]').first();

  await toastSelector.waitFor({ state: 'visible', timeout: 10_000 });
  return toastSelector.textContent() || '';
}

/**
 * Helper: get the current user from localStorage.
 */
export async function getStoredUser(page: Page): Promise<Record<string, unknown> | null> {
  return page.evaluate(() => {
    const raw = localStorage.getItem('auth_user');
    return raw ? JSON.parse(raw) : null;
  });
}

/**
 * Helper: get the stored auth token.
 * NOTE: The app stores the JWT in-memory (tokenStore), NOT in localStorage.
 * This helper checks if auth_user exists in localStorage as a proxy for
 * "authenticated state is stored". Returns the user's email as a truthy value
 * if authenticated, or null if not.
 */
export async function getStoredToken(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    // The actual JWT is in-memory (tokenStore), not localStorage.
    // We return auth_user.email as a proxy for authentication state.
    const raw = localStorage.getItem('auth_user');
    if (!raw) return null;
    try {
      const user = JSON.parse(raw);
      return user?.email || null;
    } catch {
      return null;
    }
  });
}

/**
 * API base URL.
 */
export const API_BASE_URL = 'http://localhost:8089';

/**
 * Helper: mock the /api/v1/auth/refresh endpoint to return a saved JWT.
 *
 * This is required when using storageState with a rotating refresh token backend.
 * The backend invalidates each refresh token on use, so every new Playwright browser
 * context that restores the same storageState will fail on silentRefresh (401).
 *
 * This mock intercepts the refresh call and returns the JWT saved by global-setup.ts,
 * allowing all tests in a describe block to share the same auth session without
 * making real refresh calls (which would rotate and invalidate the token).
 *
 * IMPORTANT: Call this BEFORE page.goto() in beforeEach.
 * The JWT expires after 15 minutes — if the full test run takes longer, extend
 * jwt.expiration in application.properties.
 */
export async function mockRefreshEndpoint(page: Page, tokenFilePath: string): Promise<void> {
  let tokenData: { token: string; user: Record<string, unknown> } | null = null;

  try {
    const { readFileSync } = await import('fs');
    const raw = readFileSync(tokenFilePath, 'utf-8');
    tokenData = JSON.parse(raw);
  } catch {
    // Token file not found — skip mocking (test will attempt real refresh)
    return;
  }

  if (!tokenData?.token) return;

  await page.route('**/api/v1/auth/refresh', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ token: tokenData!.token }),
    });
  });
}

/**
 * Helper: open the mobile hamburger menu if the viewport is narrow (< lg breakpoint).
 * On mobile viewports, navbar links and auth buttons are inside a collapsible panel
 * that only renders when the hamburger is clicked. Call this before interacting with
 * any nav element that may be hidden on mobile.
 */
export async function openMobileMenuIfNeeded(page: Page): Promise<void> {
  const hamburger = page.locator('button[aria-label="Toggle navigation"]');
  const isVisible = await hamburger.isVisible({ timeout: 1_000 }).catch(() => false);
  if (isVisible) {
    await hamburger.click();
    await page.waitForTimeout(300);
  }
}
