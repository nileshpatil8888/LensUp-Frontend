import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Configuration for LensUp/Snapzera E2E Tests
 * @see https://playwright.dev/docs/test-configuration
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

  /* Run tests in files in parallel */
  fullyParallel: false,

  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,

  /* Retry on CI only */
  retries: process.env.CI ? 2 : 1,

  /* Reporter */
  reporter: [
    ['html', { open: 'never', outputFolder: 'e2e/reports/html' }],
    ['json', { outputFile: 'e2e/reports/test-results.json' }],
    ['list'],
  ],

  /* Shared settings for all the projects below */
  use: {
    baseURL: 'http://localhost:5175',

    /* Collect trace on failure */
    trace: 'on-first-retry',

    /* Screenshot on failure */
    screenshot: 'only-on-failure',

    /* Video on failure */
    video: 'retain-on-failure',

    /* Default navigation timeout */
    navigationTimeout: 15_000,

    /* Action timeout */
    actionTimeout: 10_000,
  },

  /* Configure projects (Chromium only for speed) */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  /* Output folder for test artifacts */
  outputDir: 'e2e/test-results',

  /* Web server configuration - starts dev server if not running */
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
