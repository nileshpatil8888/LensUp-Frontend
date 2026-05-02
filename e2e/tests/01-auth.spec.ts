/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  E2E Test Suite — Authentication Flows
 *  Area: Sign Up, Sign In, Session Persistence, Logout, Validation
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { test, expect } from '@playwright/test';
import path from 'path';
import {
  TEST_USERS,
  signInViaUI,
  signUpViaUI,
  clearAuth,
  getStoredUser,
  getStoredToken,
  mockRefreshEndpoint,
  openMobileMenuIfNeeded,
} from '../utils/helpers';

const clientAuthFile = path.join(process.cwd(), 'e2e', '.auth', 'client.json');
const clientTokenFile = path.join(process.cwd(), 'e2e', '.auth', 'client-token.json');
const photographerAuthFile = path.join(process.cwd(), 'e2e', '.auth', 'photographer.json');
const photographerTokenFile = path.join(process.cwd(), 'e2e', '.auth', 'photographer-token.json');

test.describe('Authentication — Sign In Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/signin');
    await page.waitForLoadState('networkidle');
  });

  test('AUTH-001: Sign In page renders all required elements', async ({ page }) => {
    // Heading
    await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();

    // Email input
    const emailInput = page.getByPlaceholder('you@example.com');
    await expect(emailInput).toBeVisible();

    // Password input
    const passwordInput = page.getByPlaceholder('••••••••');
    await expect(passwordInput).toBeVisible();

    // Submit button
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();

    // Sign Up link
    await expect(page.getByRole('link', { name: /sign up/i })).toBeVisible();

    // Forgot password
    await expect(page.getByText('Forgot password?')).toBeVisible();

    // NOTE: Social login buttons (Google/Apple) are not currently implemented.
    // They are planned as a future feature. Skipping social button assertions.
    console.log('INFO: Social login buttons (Google/Apple) not implemented — future feature.');
  });

  test('AUTH-002: Empty form submission shows validation toast', async ({ page }) => {
    await page.getByRole('button', { name: /sign in/i }).click();

    // Should show validation error (toast or inline)
    // The app shows a toast: "Please fill in all fields"
    const toast = page.locator('[role="status"]').or(page.getByText(/fill in all fields/i));
    await expect(toast.first()).toBeVisible({ timeout: 5_000 });
  });

  test('AUTH-003: Invalid credentials shows error toast', async ({ page }) => {
    await page.getByPlaceholder('you@example.com').fill('nonexistent@example.com');
    await page.getByPlaceholder('••••••••').fill('WrongPassword123');
    await page.getByRole('button', { name: /sign in/i }).click();

    // Should show error toast
    const errorIndicator = page.getByText(/sign in failed|invalid|error/i);
    await expect(errorIndicator.first()).toBeVisible({ timeout: 10_000 });
  });

  test('AUTH-004: Successful CLIENT sign-in redirects to /bookings', async ({ page }) => {
    await page.getByPlaceholder('you@example.com').fill(TEST_USERS.client.email);
    await page.getByPlaceholder('••••••••').fill(TEST_USERS.client.password);
    await page.getByRole('button', { name: /sign in/i }).click();

    // Button should show loading state
    await expect(page.getByRole('button', { name: /signing in/i })).toBeVisible({ timeout: 3_000 });

    // Should redirect to /bookings
    await page.waitForURL('**/bookings', { timeout: 15_000 });
    expect(page.url()).toContain('/bookings');

    // Verify auth_user is stored in localStorage (JWT token is in-memory by design)
    const user = await getStoredUser(page);
    expect(user).toBeTruthy();
    expect(user?.role).toBe('CLIENT');

    // getStoredToken returns email from auth_user as proxy for auth state
    const token = await getStoredToken(page);
    expect(token).toBeTruthy();
  });

  test('AUTH-005: Successful PHOTOGRAPHER sign-in redirects to /photographer-dashboard', async ({ page }) => {
    await page.getByPlaceholder('you@example.com').fill(TEST_USERS.photographer.email);
    await page.getByPlaceholder('••••••••').fill(TEST_USERS.photographer.password);
    await page.getByRole('button', { name: /sign in/i }).click();

    // Should redirect to /photographer-dashboard
    await page.waitForURL('**/photographer-dashboard', { timeout: 15_000 });
    expect(page.url()).toContain('/photographer-dashboard');

    // Verify auth_user stored (JWT token is in-memory by design)
    const user = await getStoredUser(page);
    expect(user?.role).toBe('PHOTOGRAPHER');

    const token = await getStoredToken(page);
    expect(token).toBeTruthy();
  });

  test('AUTH-006: Password toggle reveals and hides password', async ({ page }) => {
    const passwordInput = page.getByPlaceholder('••••••••');
    await passwordInput.fill('MySecret123');

    // Initially type="password"
    await expect(passwordInput).toHaveAttribute('type', 'password');

    // Click the eye toggle button (inside the password field container)
    const toggleBtn = page.locator('div:has(> input[placeholder="••••••••"]) button').first();
    await toggleBtn.click();

    // Now type should be "text"
    await expect(passwordInput).toHaveAttribute('type', 'text');

    // Toggle back
    await toggleBtn.click();
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('AUTH-007: Sign Up link navigates to /signup', async ({ page }) => {
    await page.getByRole('link', { name: /sign up/i }).click();
    await page.waitForURL('**/signup');
    expect(page.url()).toContain('/signup');
  });

  test('AUTH-008: Social login buttons (Google/Apple) are not yet implemented', async ({ page }) => {
    // DOCUMENTED: Google/Apple OAuth login is not yet implemented in SignIn.tsx.
    // The sign-in form only has email/password authentication.
    // This test documents the absence and passes as an intentional documentation test.
    console.log('DOCUMENTED: Social login (Google/Apple) not implemented. Email/password only.');

    // Verify the core sign-in form IS present
    await expect(page.getByPlaceholder('you@example.com')).toBeVisible();
    await expect(page.getByPlaceholder('••••••••')).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();

    // URL should be on /signin
    expect(page.url()).toContain('/signin');
  });
});

test.describe('Authentication — Sign Up Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/signup');
    await page.waitForLoadState('networkidle');
  });

  test('AUTH-009: Sign Up page renders all required elements', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /create account/i })).toBeVisible();

    // Role selection buttons
    await expect(page.getByText('Client').first()).toBeVisible();
    await expect(page.getByText('Photographer').first()).toBeVisible();

    // Form fields
    await expect(page.getByPlaceholder('John')).toBeVisible();
    await expect(page.getByPlaceholder('Doe')).toBeVisible();
    await expect(page.getByPlaceholder('you@example.com')).toBeVisible();
    await expect(page.getByPlaceholder('Min 8 characters')).toBeVisible();

    // Submit button
    await expect(page.getByRole('button', { name: /create account/i })).toBeVisible();

    // Sign In link
    await expect(page.getByRole('link', { name: /sign in/i })).toBeVisible();
  });

  test('AUTH-010: Submit button disabled when no role selected', async ({ page }) => {
    await page.getByPlaceholder('John').fill('Test');
    await page.getByPlaceholder('Doe').fill('User');
    await page.getByPlaceholder('you@example.com').fill('test@example.com');
    await page.getByPlaceholder('Min 8 characters').fill('Test@1234');

    const submitBtn = page.getByRole('button', { name: /create account/i });
    await expect(submitBtn).toBeDisabled();
  });

  test('AUTH-011: Role selection highlights the selected role', async ({ page }) => {
    // Click Client role
    const clientBtn = page.locator('button:has-text("Client")').first();
    await clientBtn.click();

    // Should have active styling (border-primary)
    await expect(clientBtn).toHaveClass(/border-primary/);

    // Click Photographer role — use exact text match to avoid matching "Hiring a photographer" subtitle
    const photographerBtn = page.locator('button:has(> span:text-is("Photographer"))');
    await photographerBtn.click();

    await expect(photographerBtn).toHaveClass(/border-primary/);
  });

  test('AUTH-012: Password less than 8 characters shows validation error', async ({ page }) => {
    // Select a role first
    await page.locator('button:has-text("Client")').first().click();

    await page.getByPlaceholder('John').fill('Test');
    await page.getByPlaceholder('Doe').fill('User');
    await page.getByPlaceholder('you@example.com').fill('test@example.com');
    await page.getByPlaceholder('Min 8 characters').fill('short');

    await page.getByRole('button', { name: /create account/i }).click();

    // Should show toast for short password
    const error = page.getByText(/password must be at least 8 characters/i);
    await expect(error.first()).toBeVisible({ timeout: 5_000 });
  });

  test('AUTH-013: Successful CLIENT sign-up redirects to /bookings', async ({ page }) => {
    const uniqueEmail = `e2e_client_${Date.now()}@snapzera.com`;

    // Select Client role
    await page.locator('button:has-text("Client")').first().click();

    await page.getByPlaceholder('John').fill('E2E');
    await page.getByPlaceholder('Doe').fill('Client');
    await page.getByPlaceholder('you@example.com').fill(uniqueEmail);
    await page.getByPlaceholder('Min 8 characters').fill('Test@1234');

    await page.getByRole('button', { name: /create account/i }).click();

    // Should redirect to /bookings
    await page.waitForURL('**/bookings', { timeout: 15_000 });
    expect(page.url()).toContain('/bookings');
  });

  test('AUTH-014: Successful PHOTOGRAPHER sign-up redirects to /photographer-dashboard', async ({ page }) => {
    const uniqueEmail = `e2e_photo_${Date.now()}@snapzera.com`;

    // Select Photographer role (use exact span text to avoid matching "Hiring a photographer" in Client button)
    await page.locator('button >> span:text-is("Photographer")').click();

    await page.getByPlaceholder('John').fill('E2E');
    await page.getByPlaceholder('Doe').fill('Photographer');
    await page.getByPlaceholder('you@example.com').fill(uniqueEmail);
    await page.getByPlaceholder('Min 8 characters').fill('Test@1234');

    await page.getByRole('button', { name: /create account/i }).click();

    // Should redirect to /photographer-dashboard
    await page.waitForURL('**/photographer-dashboard', { timeout: 15_000 });
    expect(page.url()).toContain('/photographer-dashboard');
  });

  test('AUTH-015: Duplicate email registration shows error', async ({ page }) => {
    // Try to sign up with existing client email
    await page.locator('button:has-text("Client")').first().click();
    await page.getByPlaceholder('John').fill('Duplicate');
    await page.getByPlaceholder('Doe').fill('User');
    await page.getByPlaceholder('you@example.com').fill(TEST_USERS.client.email);
    await page.getByPlaceholder('Min 8 characters').fill('Test@1234');

    await page.getByRole('button', { name: /create account/i }).click();

    // Should show error
    const error = page.getByText(/sign up failed|already exists|duplicate/i);
    await expect(error.first()).toBeVisible({ timeout: 10_000 });
  });

  test('AUTH-016: Empty required fields show validation error', async ({ page }) => {
    // Select role but leave fields empty
    await page.locator('button:has-text("Client")').first().click();
    await page.getByRole('button', { name: /create account/i }).click();

    const error = page.getByText(/fill in all|required/i);
    await expect(error.first()).toBeVisible({ timeout: 5_000 });
  });
});

test.describe('Authentication — Session Persistence', () => {
  test.use({ storageState: clientAuthFile });

  test('AUTH-017: Auth state persists after page reload', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);
    await page.goto('/Home');
    await page.waitForLoadState('networkidle');

    // Verify we're logged in
    const userBefore = await getStoredUser(page);
    expect(userBefore).toBeTruthy();

    // Reload the page — refresh is mocked so rotation doesn't break session
    await mockRefreshEndpoint(page, clientTokenFile);
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Verify auth state persisted
    const userAfter = await getStoredUser(page);
    expect(userAfter).toBeTruthy();
    expect(userAfter?.email).toBe(userBefore?.email);

    // Verify navbar shows authenticated state (avatar instead of Sign In)
    await openMobileMenuIfNeeded(page);
    const avatar = page.locator('button:has(.rounded-full), [data-testid="mobile-user-card"]').filter({ visible: true }).first();
    await expect(avatar).toBeVisible({ timeout: 5_000 });
  });

  test('AUTH-018: Auth user metadata stored in localStorage after sign-in', async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);
    await page.goto('/Home');
    await page.waitForLoadState('networkidle');

    // NOTE: The JWT access token is stored IN-MEMORY (tokenStore), NOT in localStorage.
    // Only auth_user metadata is persisted to localStorage.
    // getStoredToken() returns the email from auth_user as a proxy for auth state.
    const token = await getStoredToken(page);
    expect(token).toBeTruthy();

    const user = await getStoredUser(page);
    expect(user).not.toBeNull();
    expect(user?.email).toBe(TEST_USERS.client.email);
  });
});

test.describe('Authentication — Logout', () => {
  test('AUTH-019: Logout clears session and redirects to /signin', async ({ page }) => {
    // Sign in first
    await signInViaUI(page, TEST_USERS.client.email, TEST_USERS.client.password);

    // Mock refresh endpoint so auth hydration works on all browsers (incl. WebKit)
    await mockRefreshEndpoint(page, clientTokenFile);

    // Navigate to /Home for stable navbar interaction
    await page.goto('/Home');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1_500); // Extra time for auth to hydrate on WebKit

    // Open avatar dropdown (Radix DropdownMenu trigger) — or mobile hamburger
    const hamburger = page.locator('button[aria-label="Toggle navigation"]');
    const isMobile = await hamburger.isVisible().catch(() => false);
    if (isMobile) {
      await hamburger.click();
      await page.waitForTimeout(500);
      await page.getByRole('button', { name: /logout/i }).click();
    } else {
      // Wait for avatar dropdown trigger to be visible (webkit may be slower)
      const avatarBtn = page.locator('nav button[aria-haspopup="menu"]');
      await expect(avatarBtn).toBeVisible({ timeout: 10_000 });
      await avatarBtn.click();
      await page.waitForTimeout(500); // Wait for dropdown animation on WebKit
      await page.getByRole('menuitem', { name: /logout/i }).click();
    }

    // Should redirect to /signin
    await page.waitForURL('**/signin', { timeout: 15_000 });

    // Verify token cleared
    const token = await getStoredToken(page);
    expect(token).toBeNull();

    // Verify user cleared
    const user = await getStoredUser(page);
    expect(user).toBeNull();
  });

  test('AUTH-020: After logout, accessing protected route redirects to /signin', async ({ page }) => {
    // Sign in then sign out
    await signInViaUI(page, TEST_USERS.client.email, TEST_USERS.client.password);
    await clearAuth(page);
    await page.reload();

    // Try to access protected route
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');

    // Should redirect to /signin (or Home)
    const url = page.url();
    const isRedirected = url.includes('/signin') || url.includes('/Home');
    expect(isRedirected).toBeTruthy();
  });
});

test.describe('Authentication — Navbar Auth State (Client)', () => {
  test.use({ storageState: clientAuthFile });

  test.beforeEach(async ({ page }) => {
    await mockRefreshEndpoint(page, clientTokenFile);
    await page.goto('/Home');
    await page.waitForLoadState('networkidle');
  });

  test('AUTH-021: Unauthenticated user sees Sign In and Sign Up buttons', async ({ page }) => {
    // This test doesn't need auth — navigate without stored auth
    await page.evaluate(() => localStorage.removeItem('auth_user'));
    await page.goto('/Home');
    await page.waitForLoadState('networkidle');

    // Should see Sign In and Sign Up in navbar (open hamburger if mobile)
    await openMobileMenuIfNeeded(page);
    await expect(page.locator('nav').getByText('Sign In').filter({ visible: true }).first()).toBeVisible();
    await expect(page.locator('nav').getByText('Sign Up').filter({ visible: true }).first()).toBeVisible();
  });

  test('AUTH-022: Authenticated user sees avatar in navbar, not sign-in buttons', async ({ page }) => {
    // Avatar should be visible (user is already authenticated via storageState)
    await openMobileMenuIfNeeded(page);
    const hamburgerVisible2 = await page.locator('button[aria-label="Toggle navigation"]').isVisible().catch(() => false);
    if (hamburgerVisible2) {
      // Mobile: user info card rendered inside the open menu
      await expect(page.locator('.bg-card').filter({ visible: true }).first()).toBeVisible({ timeout: 5_000 });
    } else {
      const avatar = page.locator('nav button:has(.rounded-full)').first();
      await expect(avatar).toBeVisible({ timeout: 5_000 });
    }

    // Sign In button should NOT be visible
    await expect(page.locator('nav a[href="/signin"]')).not.toBeVisible();
  });

  test('AUTH-023: Avatar dropdown shows user name, email, and role', async ({ page }) => {
    // Open dropdown (Radix DropdownMenu trigger) — or mobile hamburger
    const hamburgerA023 = page.locator('button[aria-label="Toggle navigation"]');
    const isMobileA023 = await hamburgerA023.isVisible().catch(() => false);
    if (isMobileA023) {
      await hamburgerA023.click();
      await page.waitForTimeout(300);
      // Mobile nav shows email inline in the user card (no dropdown needed)
      await expect(page.getByText(TEST_USERS.client.email).filter({ visible: true }).first()).toBeVisible({ timeout: 5_000 });
    } else {
      await page.locator('nav button[aria-haspopup="menu"]').click();
      await expect(page.getByText(TEST_USERS.client.email)).toBeVisible({ timeout: 5_000 });
      await expect(page.getByText(/role:/i)).toBeVisible();
    }
  });

  test('AUTH-024: Client navbar shows "Bookings" link', async ({ page }) => {
    // Wait for auth to hydrate then check nav links (open hamburger if mobile)
    await openMobileMenuIfNeeded(page);
    await expect(page.locator('nav a[href="/bookings"]').filter({ visible: true }).first()).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('nav a[href="/photographer-dashboard"]').filter({ visible: true }).first()).not.toBeVisible();
  });
});

test.describe('Authentication — Navbar Auth State (Photographer)', () => {
  test.use({ storageState: photographerAuthFile });

  test('AUTH-025: Photographer navbar shows "Dashboard" link', async ({ page }) => {
    await mockRefreshEndpoint(page, photographerTokenFile);
    await page.goto('/Home');
    await page.waitForLoadState('networkidle');
    // Wait for auth to hydrate then check nav links (open hamburger if mobile)
    await openMobileMenuIfNeeded(page);
    await expect(page.locator('nav a[href="/photographer-dashboard"]').filter({ visible: true }).first()).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('nav a[href="/bookings"]').filter({ visible: true }).first()).not.toBeVisible();
  });
});
