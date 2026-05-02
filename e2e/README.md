# Snapzera — E2E Testing System

> End-to-end automated testing for the Snapzera photography marketplace platform.

## Architecture

```
e2e/
├── pages/              # Page Object Model (POM) classes
│   ├── BasePage.ts         — shared helpers, API mocking, scroll, toasts
│   ├── SignInPage.ts        — sign-in form interactions
│   ├── SignUpPage.ts        — registration flow
│   ├── HomePage.ts          — hero, category tiles, navbar
│   ├── BrowsePage.ts        — photographer search/filter
│   ├── BookingWizardPage.ts — 4-step booking wizard
│   ├── ClientDashboardPage.ts
│   ├── PhotographerDashboardPage.ts
│   ├── FeedPage.ts          — post feed, likes, comments
│   ├── AdminPanelPage.ts    — admin tabs, payment verification
│   └── index.ts             — barrel export
│
├── fixtures/
│   └── index.ts        — custom test fixtures with pre-authenticated contexts
│                          (clientPage, photographerPage, adminPage, clientApi, photographerApi)
│
├── data/
│   └── index.ts        — test data factories & mock API responses
│
├── utils/
│   ├── global-setup.ts — runs once before all tests; signs in as CLIENT and PHOTOGRAPHER,
│   │                     saves auth state to .auth/ for reuse
│   ├── helpers.ts      — TEST_USERS, signInViaUI/API, clearAuth, mockRefreshEndpoint
│   └── selectors.ts    — SIGN_IN, SIGN_UP, NAVBAR, DASHBOARD, BOOKING, COMMON constants
│
├── tests/
│   ├── smoke/
│   │   └── smoke.spec.ts        — @smoke — 13 critical path checks
│   ├── api/
│   │   └── api-integration.spec.ts — @api — 25+ backend API contract tests
│   ├── 01-auth.spec.ts
│   ├── 02-photographer-dashboard.spec.ts
│   ├── 03-homepage-feed.spec.ts
│   ├── 04-user-interactions.spec.ts
│   ├── 05-availability-calendar.spec.ts
│   ├── 06-booking-flow.spec.ts
│   ├── 07-payment-flow.spec.ts
│   ├── 08-security-permissions.spec.ts
│   ├── 09-messaging-flow.spec.ts
│   ├── 10-photographer-onboarding.spec.ts
│   ├── 11-admin-flow.spec.ts
│   ├── 12-review-flow.spec.ts
│   ├── 13-reels-flow.spec.ts
│   ├── 14-profile-management.spec.ts
│   └── 15-cross-browser.spec.ts  — mobile viewports, responsive
│
└── .auth/              — auth state files (gitignored)
    ├── client.json
    ├── client-token.json
    ├── photographer.json
    └── photographer-token.json
```

---

## Test Users

| Role         | Email                       | Password    | Notes                                |
|--------------|-----------------------------|-------------|--------------------------------------|
| CLIENT       | testclient@snapzera.com     | Test@1234   | User ID 19                           |
| PHOTOGRAPHER | testphoto@snapzera.com      | Test@1234   | User ID 20, UUID `771f37ee-...`       |
| ADMIN        | testadmin@snapzera.com      | Test@1234   | User ID 22 — must add to global-setup|
| NEW USER     | Generated per test run      | Test@1234   | Unique email via `Date.now()`        |

Test photographer UUID for booking flow: `00000000-0000-0000-0000-000000000001`

---

## Running Tests

### Prerequisites

```bash
npm install
npx playwright install --with-deps   # installs all browsers + system deps
```

### Authentication Setup

The global setup signs in via UI once before all tests and saves auth state:

```bash
# Auth state files are created at e2e/.auth/ — gitignored
# They are regenerated automatically on each test run
```

### Commands

```bash
# Smoke tests only (fastest — ~2 min)
npx playwright test --project=smoke

# Full regression on Chromium
npx playwright test --project=chromium

# Specific test file
npx playwright test e2e/tests/06-booking-flow.spec.ts

# By tag
npx playwright test --grep @smoke
npx playwright test --grep @api
npx playwright test --grep @regression

# All browsers in parallel
npx playwright test

# With UI mode (for debugging)
npx playwright test --ui

# With headed browser (visible)
npx playwright test --headed --project=chromium

# Mobile viewport tests
npx playwright test e2e/tests/15-cross-browser.spec.ts --project=mobile-chrome
```

---

## Writing Tests

### Authenticated test (preferred pattern)

```ts
import { test, expect } from '../fixtures';
import { ClientDashboardPage } from '../pages';

test('My test', async ({ clientPage }) => {
  const dashboard = new ClientDashboardPage(clientPage);
  await dashboard.navigate();
  await dashboard.expectPageLoaded();
});
```

### StorageState + mockRefreshEndpoint pattern

Use this when `test.use({ storageState: clientAuthFile })` is set at the describe level:

```ts
import { mockRefreshEndpoint } from '../utils/helpers';

test.describe('My tests', () => {
  test.use({ storageState: 'e2e/.auth/client.json' });

  test('My test', async ({ page }) => {
    // MUST be called BEFORE page.goto() to intercept token refresh
    await mockRefreshEndpoint(page, 'e2e/.auth/client-token.json');
    await page.goto('/dashboard');
  });
});
```

### API mocking

```ts
// Mock a specific endpoint
await page.route('**/api/bookings/**', route =>
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ... }),
  })
);

// Or use BasePage helper
const base = new BasePage(page);
await base.mockApi('**/api/endpoint', { status: 200, body: mockData });
await base.mockApiError('**/api/endpoint', 503);
```

### Test data factories

```ts
import { TestUsers, TestBookings, TestSearches, MockResponses } from '../data';

const user = TestUsers.newClient();       // unique email per call
const booking = TestBookings.validRequest;
const auth = MockResponses.authSignIn('client@example.com', 'CLIENT');
```

### Test IDs

Follow the convention `AREA-NNN`:

| Area             | Prefix      |
|------------------|-------------|
| Auth             | `AUTH-`     |
| Smoke            | `SMK-`      |
| API tests        | `API-`      |
| Booking          | `BOOK-`     |
| Payment          | `PAY-`      |
| Admin            | `ADMIN-`    |
| Reviews          | `REVIEW-`   |
| Reels            | `REEL-`     |
| Profile          | `PROFILE-`  |
| Mobile/Responsive| `MOBILE-`   |

### Tags

```ts
test('My test', { tag: ['@smoke'] }, async ({ page }) => { ... });
test('My test', { tag: ['@regression'] }, async ({ page }) => { ... });
test('My test', { tag: ['@api'] }, async ({ page }) => { ... });
```

---

## Playwright Projects

| Project        | Browser         | Viewport        | Purpose                     |
|----------------|-----------------|-----------------|------------------------------|
| `smoke`        | Chromium        | 1280×720        | @smoke tests, fast CI gate  |
| `chromium`     | Chromium        | 1280×720        | Full regression             |
| `firefox`      | Firefox         | 1280×720        | Cross-browser regression    |
| `webkit`       | WebKit (Safari) | 1280×720        | Safari regression           |
| `mobile-chrome`| Chromium        | 393×851 (Pixel 5) | Mobile viewport           |
| `mobile-safari`| WebKit          | 390×844 (iPhone 13) | Mobile Safari           |

---

## CI/CD Pipeline

The workflow at `.github/workflows/e2e-playwright.yml` runs:

1. **Smoke Tests** — always, gates other jobs
2. **API Tests** — after smoke, on push/PR and manual `api`/`full` triggers
3. **Full Regression** — 3 browsers in parallel matrix, main branch pushes only
4. **Mobile Tests** — main branch pushes and manual `full` trigger

### Manual trigger

Go to Actions → "E2E Tests — Snapzera" → "Run workflow" and select a suite:
- `smoke` — quick gate
- `api` — API contract tests
- `regression` — cross-browser regression
- `full` — everything

### Artifacts

Test results and HTML reports are uploaded on every run:
- `e2e/reports/html/` — Playwright HTML report
- `e2e/reports/test-results.json` — JSON results
- `e2e/reports/junit.xml` — JUnit XML (CI integration)
- `e2e/test-results/` — screenshots, traces, videos on failure

---

## Troubleshooting

### Auth state expired / tests failing with 401

```bash
# Delete auth state and re-run to regenerate
rm -rf e2e/.auth
npx playwright test
```

### Backend not running — API tests skipping

API integration tests (`e2e/tests/api/`) require the backend running on port 8089. Tests gracefully skip if backend is not reachable. Start the backend:

```bash
# From LensUp-Backend/
./gradlew bootRun
```

### Flaky tests

- Increase `timeout` in playwright.config.ts for slow CI environments
- Add explicit `await page.waitForTimeout(N)` before assertions on animated content
- Use `{ timeout: 5_000 }` on `expect` calls for async state

### Running a single spec in headed mode

```bash
npx playwright test e2e/tests/06-booking-flow.spec.ts --headed --project=chromium
```
