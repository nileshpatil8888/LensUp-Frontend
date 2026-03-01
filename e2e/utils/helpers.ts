import { Page } from '@playwright/test';

/**
 * Test user credentials for E2E tests.
 * These must match existing users in the backend database.
 * If they don't exist, tests will document failures accordingly.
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
    email: 'testphotographer@snapzera.com',
    password: 'Test@1234',
    firstName: 'Test',
    lastName: 'Photographer',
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

  // Inject into localStorage
  await page.goto('/');
  await page.evaluate(
    ({ token, user }) => {
      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', JSON.stringify(user));
    },
    {
      token: data.token,
      user: {
        userId: data.userId,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
      },
    },
  );

  // Reload so AuthContext picks up the stored data
  await page.reload();
  await page.waitForLoadState('networkidle');

  return { token: data.token, user: data };
}

/**
 * Helper: clear auth state from localStorage.
 */
export async function clearAuth(page: Page): Promise<void> {
  await page.evaluate(() => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  });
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
 */
export async function getStoredToken(page: Page): Promise<string | null> {
  return page.evaluate(() => localStorage.getItem('auth_token'));
}

/**
 * API base URL.
 */
export const API_BASE_URL = 'http://localhost:8089';
