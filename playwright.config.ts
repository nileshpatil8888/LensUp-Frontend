import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Configuration for Snapzera E2E Tests
 * @see https://playwright.dev/docs/test-configuration
 *
 * Projects:
 *   smoke        — @smoke tagged tests, Chromium only, fast feedback
 *   chromium     — Full regression on Desktop Chrome
 *   firefox      — Full regression on Desktop Firefox
 *   webkit       — Full regression on Desktop Safari (WebKit)
 *   mobile-chrome — Mobile Chrome (Pixel 5 viewport)
 *   mobile-safari — Mobile Safari (iPhone 13 viewport)
 *
 * Run specific suites:
 *   npx playwright test --project=smoke
 *   npx playwright test --project=chromium
 *   npx playwright test --grep @api
 *   npx playwright test --grep @regression
 */
export default defineConfig({
  testDir: './e2e/tests',

  /* Global setup: signs in once per role and saves auth state to disk */
  globalSetup: './e2e/utils/global-setup.ts',

  /* Maximum time one test can run */
  timeout: 60_000,

  /* Expect timeout */
  expect: {
    timeout: 10_000,
  },

  /* Run spec files in parallel (each file runs serially by default within the file) */
  fullyParallel: false,

  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,

  /* Retry on CI only */
  retries: process.env.CI ? 2 : 1,

  /* Reporters — html, json, junit (for CI), and list */
  reporter: [
    ['html', { open: 'never', outputFolder: 'e2e/reports/html' }],
    ['json', { outputFile: 'e2e/reports/test-results.json' }],
    ['junit', { outputFile: 'e2e/reports/junit.xml' }],
    ['list'],
  ],

  /* Shared settings for all projects */
  use: {
    baseURL: 'http://localhost:5175',

    /* Collect trace on first retry */
    trace: 'on-first-retry',

    /* Screenshot on failure */
    screenshot: 'only-on-failure',

    /* Video on failure */
    video: 'retain-on-failure',

    /* Navigation timeout */
    navigationTimeout: 15_000,

    /* Action timeout */
    actionTimeout: 10_000,
  },

  /* Projects — ordered so smoke runs first on CI */
  projects: [
    // ── Smoke: fast @smoke-tagged tests in Chromium only ──────────────────
    {
      name: 'smoke',
      grep: /@smoke/,
      use: { ...devices['Desktop Chrome'] },
      fullyParallel: true,
    },

    // ── Full regression — desktop browsers ────────────────────────────────
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    // ── Mobile viewports ──────────────────────────────────────────────────
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 13'] },
    },
  ],

  /* Output folder for test artifacts */
  outputDir: 'e2e/test-results',

  /* Web server — reuse existing dev server if already running on 5175 */
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5175',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
