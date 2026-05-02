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

/** Generic HTTP request helper (no external deps). */
async function apiRequest(
  method: string,
  path: string,
  token: string,
  body?: Record<string, unknown>,
): Promise<{ status: number; body: string }> {
  const { default: http } = await import('http');
  return new Promise((resolve) => {
    const payload = body ? JSON.stringify(body) : '';
    const req = http.request(
      {
        hostname: 'localhost',
        port: 8089,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'Content-Length': Buffer.byteLength(payload),
        },
        timeout: 10_000,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => resolve({ status: res.statusCode || 0, body: data }));
      },
    );
    req.on('error', () => resolve({ status: 0, body: '' }));
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, body: '' }); });
    if (payload) req.write(payload);
    req.end();
  });
}

/** Seed the photographer profile for testphoto@snapzera.com. Returns profile UUID or null. */
async function seedPhotographerProfile(token: string): Promise<string | null> {
  const res = await apiRequest('POST', '/api/photographers', token, {
    name: 'Test Photo',
    bio: 'Professional photographer for E2E testing. Wedding, portrait and event photography.',
    city: 'Mumbai',
    state: 'Maharashtra',
    startingPrice: 15000,
    maxPrice: 50000,
    categories: ['WEDDING', 'PORTRAIT'],
  });

  if (res.status === 201 || res.status === 200) {
    try {
      const data = JSON.parse(res.body);
      return (data.id as string) || null;
    } catch { return null; }
  }

  if (res.status === 409) {
    // Profile already exists — fetch by user ID
    const tokenData = JSON.parse(require('fs').readFileSync(TOKEN_FILE.photographer, 'utf-8'));
    const userId = tokenData?.user?.userId;
    if (userId) {
      const lookup = await apiRequest('GET', `/api/photographers/user/${userId}`, token);
      if (lookup.status === 200) {
        try {
          const data = JSON.parse(lookup.body);
          return (data.id as string) || null;
        } catch { return null; }
      }
    }
    return null;
  }

  console.warn(`⚠️  Photographer profile seed returned ${res.status}: ${res.body.substring(0, 100)}`);
  return null;
}

/** Seed a PENDING booking from testclient → photographer. */
async function seedTestBooking(clientToken: string, photographerProfileId: string): Promise<void> {
  const futureDate = new Date();
  futureDate.setMonth(futureDate.getMonth() + 3);
  const eventDate = futureDate.toISOString().split('T')[0];

  const res = await apiRequest('POST', '/api/bookings/initiate', clientToken, {
    photographerId: photographerProfileId,
    eventType: 'PORTRAIT',
    serviceType: 'PORTRAIT',
    eventDate,
    startTime: '10:00',
    endTime: '14:00',
    location: 'Mumbai, Maharashtra',
    clientMessage: 'E2E automated test booking — please ignore.',
    agreedPrice: 15000,
    price: 15000,
  });

  if (res.status === 200 || res.status === 201) {
    console.log(`✅  Test booking seeded for photographer ${photographerProfileId}`);
  } else {
    console.warn(`⚠️  Booking seed returned ${res.status}: ${res.body.substring(0, 100)}`);
  }
}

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

async function isBackendReachable(): Promise<boolean> {
  try {
    const { default: http } = await import('http');
    return await new Promise((resolve) => {
      const req = http.request(
        { hostname: 'localhost', port: 8089, path: '/actuator/health', method: 'GET', timeout: 3000 },
        (res) => resolve(res.statusCode !== undefined),
      );
      req.on('error', () => resolve(false));
      req.on('timeout', () => { req.destroy(); resolve(false); });
      req.end();
    });
  } catch {
    return false;
  }
}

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
    let response: Awaited<ReturnType<typeof route.fetch>>;
    let bodyText = '';
    try {
      response = await route.fetch();
      bodyText = await response.text();
    } catch (err) {
      // Backend unreachable — fulfill with 503 so the UI shows an error
      // rather than leaving the route hanging forever
      await route.fulfill({ status: 503, body: 'Backend unavailable' });
      return;
    }
    const response2 = response!;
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
      status: response2.status(),
      headers: response2.headers() as Record<string, string>,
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

  const backendUp = await isBackendReachable();
  if (!backendUp) {
    console.warn(
      '\n⚠️  Backend not reachable on port 8089 — skipping auth state generation.\n' +
      '   Tests using storageState will be skipped or run in degraded mode.\n' +
      '   Start the backend then re-run to generate fresh auth tokens.\n',
    );
    // Write empty placeholder files so tests don't crash on missing files
    for (const role of ['client', 'photographer'] as const) {
      const sp = STORAGE_STATE[role];
      const tp = TOKEN_FILE[role];
      if (!fs.existsSync(sp)) fs.writeFileSync(sp, JSON.stringify({ cookies: [], origins: [] }, null, 2));
      if (!fs.existsSync(tp)) fs.writeFileSync(tp, JSON.stringify({ token: '', user: {} }, null, 2));
    }
    return;
  }

  // Sign in sequentially to avoid rate limiting
  try { await saveAuthState('client'); } catch (e) { console.error('❌  client auth failed:', e); }
  try { await saveAuthState('photographer'); } catch (e) { console.error('❌  photographer auth failed:', e); }

  // ── Seed test data ──────────────────────────────────────────────────────
  // Create the photographer profile (testphoto has no profile after a fresh DB).
  // Also seed one pending booking so dashboard tests can find booking rows.
  try {
    const photographerTokenData = JSON.parse(fs.readFileSync(TOKEN_FILE.photographer, 'utf-8'));
    const clientTokenData = JSON.parse(fs.readFileSync(TOKEN_FILE.client, 'utf-8'));

    if (photographerTokenData.token) {
      const profileId = await seedPhotographerProfile(photographerTokenData.token);
      console.log(`📸  Photographer profile: ${profileId ?? 'FAILED'}`);

      // Save profile ID so tests can reference it
      fs.writeFileSync(
        path.join(authDir, 'photographer-profile.json'),
        JSON.stringify({ profileId }, null, 2),
      );

      // Seed a booking if both tokens are available
      if (profileId && clientTokenData.token) {
        await seedTestBooking(clientTokenData.token, profileId);
      }
    } else {
      console.warn('⚠️  Skipping data seed — photographer token not available');
    }
  } catch (e) {
    console.error('❌  Data seeding failed:', e);
  }
}
