import { test as base, type Page, type APIRequestContext } from '@playwright/test';
import path from 'path';
import fs from 'fs';

// ─── Auth state file paths ─────────────────────────────────────────────────

export const AUTH_FILES = {
  client: path.join(process.cwd(), 'e2e', '.auth', 'client.json'),
  photographer: path.join(process.cwd(), 'e2e', '.auth', 'photographer.json'),
  admin: path.join(process.cwd(), 'e2e', '.auth', 'admin.json'),
};

export const TOKEN_FILES = {
  client: path.join(process.cwd(), 'e2e', '.auth', 'client-token.json'),
  photographer: path.join(process.cwd(), 'e2e', '.auth', 'photographer-token.json'),
  admin: path.join(process.cwd(), 'e2e', '.auth', 'admin-token.json'),
};

// ─── Token reader ──────────────────────────────────────────────────────────

function readToken(role: keyof typeof TOKEN_FILES): string {
  const filePath = TOKEN_FILES[role];
  if (!fs.existsSync(filePath)) return '';
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    return data.token || '';
  } catch {
    return '';
  }
}

// ─── Refresh token mock ────────────────────────────────────────────────────

/**
 * Intercepts /auth/refresh so tests don't rotate the stored refresh token.
 * Must be called BEFORE page.goto().
 */
export async function mockRefresh(page: Page, role: keyof typeof TOKEN_FILES) {
  const token = readToken(role);
  if (!token) return;
  await page.route('**/api/v1/auth/refresh', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ token }),
    }),
  );
}

// ─── Fixture types ─────────────────────────────────────────────────────────

type AuthFixtures = {
  /** Page pre-authenticated as CLIENT */
  clientPage: Page;
  /** Page pre-authenticated as PHOTOGRAPHER */
  photographerPage: Page;
  /** Page pre-authenticated as ADMIN */
  adminPage: Page;
  /** Raw API request context with client Bearer token */
  clientApi: APIRequestContext;
  /** Raw API request context with photographer Bearer token */
  photographerApi: APIRequestContext;
};

// ─── Custom fixture ────────────────────────────────────────────────────────

export const test = base.extend<AuthFixtures>({
  clientPage: async ({ browser }, use) => {
    if (!fs.existsSync(AUTH_FILES.client)) {
      throw new Error(
        'Client auth state not found. Run `npx playwright test --global-setup` or run the full suite first.',
      );
    }
    const context = await browser.newContext({ storageState: AUTH_FILES.client });
    const page = await context.newPage();
    await mockRefresh(page, 'client');
    await use(page);
    await context.close();
  },

  photographerPage: async ({ browser }, use) => {
    if (!fs.existsSync(AUTH_FILES.photographer)) {
      throw new Error('Photographer auth state not found.');
    }
    const context = await browser.newContext({ storageState: AUTH_FILES.photographer });
    const page = await context.newPage();
    await mockRefresh(page, 'photographer');
    await use(page);
    await context.close();
  },

  adminPage: async ({ browser }, use) => {
    // Admin auth state may not always exist — fall back to unauthenticated
    const storageState = fs.existsSync(AUTH_FILES.admin)
      ? AUTH_FILES.admin
      : undefined;
    const context = await browser.newContext({ storageState });
    const page = await context.newPage();
    if (storageState) await mockRefresh(page, 'admin');
    await use(page);
    await context.close();
  },

  clientApi: async ({ playwright }, use) => {
    const token = readToken('client');
    const apiContext = await playwright.request.newContext({
      baseURL: process.env.VITE_API_BASE_URL || 'http://localhost:8089',
      extraHTTPHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    });
    await use(apiContext);
    await apiContext.dispose();
  },

  photographerApi: async ({ playwright }, use) => {
    const token = readToken('photographer');
    const apiContext = await playwright.request.newContext({
      baseURL: process.env.VITE_API_BASE_URL || 'http://localhost:8089',
      extraHTTPHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    });
    await use(apiContext);
    await apiContext.dispose();
  },
});

export { expect } from '@playwright/test';
