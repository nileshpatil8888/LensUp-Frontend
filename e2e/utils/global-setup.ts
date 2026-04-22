/**
 * Global Setup — Playwright Auth State
 *
 * Signs in once for each role (CLIENT, PHOTOGRAPHER) via the UI (to get a fresh
 * refresh token that is ALREADY used/rotated so storageState has the CURRENT cookie),
 * saves the browser context state to disk, and also saves the JWT access token so
 * tests can mock the /api/v1/auth/refresh endpoint and bypass refresh token rotation.
 *
 * WHY THIS APPROACH:
 * The backend uses refresh token rotation — each silentRefresh invalidates the old
 * token and issues a new one. storageState captures a static snapshot, so only the
 * FIRST test that loads the page can use silentRefresh successfully. Subsequent tests
 * that restore the same storageState get a 401 because the token was already rotated.
 *
 * SOLUTION: We navigate to the app in global setup (triggering silentRefresh + rotation),
 * save THAT rotated state, AND save the resulting JWT access token in a separate JSON file.
 * Tests mock the /refresh endpoint to return the saved JWT, bypassing rotation entirely.
 */
import { chromium } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5175';
const API_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8089';

export const STORAGE_STATE = {
  photographer: path.join(process.cwd(), 'e2e', '.auth', 'photographer.json'),
  client: path.join(process.cwd(), 'e2e', '.auth', 'client.json'),
};

export const TOKEN_FILE = {
  photographer: path.join(process.cwd(), 'e2e', '.auth', 'photographer-token.json'),
  client: path.join(process.cwd(), 'e2e', '.auth', 'client-token.json'),
};

const USERS = {
  photographer: { email: 'testphoto@snapzera.com', password: 'Test@1234' },
  client: { email: 'testclient@snapzera.com', password: 'Test@1234' },
};

async function saveAuthState(role: 'photographer' | 'client') {
  const statePath = STORAGE_STATE[role];
  const tokenPath = TOKEN_FILE[role];

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  // Step 1: Sign in via UI — this sets the HttpOnly refresh cookie + triggers
  // AuthContext to store access token in-memory. We need the actual sign-in
  // response to capture the JWT before it goes into memory.
  //
  // Intercept the sign-in response to grab the access token
  let capturedJwt = '';
  let capturedUser: Record<string, unknown> = {};

  await page.route('**/api/v1/auth/signin', async (route) => {
    const response = await route.fetch();
    const bodyText = await response.text();
    let body: Record<string, unknown> = {};
    try { body = JSON.parse(bodyText); } catch { /* non-JSON */ }
    capturedJwt = (body.token as string) || (body.accessToken as string) || '';
    capturedUser = {
      userId: body.userId,
      email: body.email,
      firstName: body.firstName,
      lastName: body.lastName,
      role: body.role,
    };
    // Forward original response unchanged (don't consume body twice)
    await route.fulfill({
      status: response.status(),
      headers: response.headers() as Record<string, string>,
      body: bodyText,
    });
  });

  // Also intercept /refresh so the post-login redirect page doesn't rotate the token
  await page.route('**/api/v1/auth/refresh', async (route) => {
    if (capturedJwt) {
      // Return minimal shape — silentRefresh() only reads { token }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ token: capturedJwt }),
      });
    } else {
      await route.continue();
    }
  });

  await page.goto(BASE_URL + '/signin');
  await page.waitForLoadState('networkidle');

  await page.getByPlaceholder('you@example.com').fill(USERS[role].email);
  await page.getByPlaceholder('••••••••').fill(USERS[role].password);
  await page.getByRole('button', { name: /sign in/i }).click();

  // Wait for post-login redirect
  await page.waitForURL((url) => !url.pathname.includes('/signin'), { timeout: 15_000 });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000); // Let AuthContext settle

  if (!capturedJwt) {
    console.warn(`⚠️  Could not capture JWT for ${role} — check sign-in response shape`);
  }

  // Save JWT + user to token file for tests to use in route mocks
  fs.writeFileSync(tokenPath, JSON.stringify({ token: capturedJwt, user: capturedUser }, null, 2));

  // Save browser context state (auth_user in localStorage + rotated refresh cookie)
  await context.storageState({ path: statePath });
  console.log(`✅  Auth state saved for ${role} — JWT captured: ${capturedJwt ? 'yes' : 'NO'}`);

  await browser.close();
}

export default async function globalSetup() {
  // Ensure .auth directory exists
  const authDir = path.join(process.cwd(), 'e2e', '.auth');
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  // Sign in sequentially to avoid rate limiting
  await saveAuthState('client');
  await saveAuthState('photographer');
}
