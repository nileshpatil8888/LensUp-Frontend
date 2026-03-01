/**
 * Selector constants for Snapzera E2E tests.
 * Since the app has no data-testid attributes, we use
 * text content, placeholders, roles, and structural selectors.
 */

// ─── Sign In Page ────────────────────────────────────────────────
export const SIGN_IN = {
  emailInput: 'input[type="email"][placeholder="you@example.com"]',
  passwordInput: 'input[type="password"][placeholder="••••••••"]',
  submitButton: 'button[type="submit"]',
  signUpLink: 'a[href="/signup"]',
  forgotPasswordLink: 'text=Forgot password?',
  googleButton: 'text=Google',
  appleButton: 'text=Apple',
  heading: 'text=Sign In',
  showPasswordToggle: 'button:has(svg)',
} as const;

// ─── Sign Up Page ────────────────────────────────────────────────
export const SIGN_UP = {
  firstNameInput: 'input[placeholder="John"]',
  lastNameInput: 'input[placeholder="Doe"]',
  emailInput: 'input[type="email"][placeholder="you@example.com"]',
  passwordInput: 'input[placeholder="Min 8 characters"]',
  submitButton: 'button[type="submit"]',
  clientRoleButton: 'text=Client',
  photographerRoleButton: 'text=Photographer',
  signInLink: 'a[href="/signin"]',
  heading: 'text=Create Account',
} as const;

// ─── Navbar ──────────────────────────────────────────────────────
export const NAVBAR = {
  brand: 'text=Snapzera',
  homeLink: 'a[href="/"]',
  feedLink: 'a[href="/feed"]',
  reelsLink: 'a[href="/reels"]',
  browseLink: 'a[href="/browse"]',
  bookingsLink: 'a[href="/bookings"]',
  dashboardLink: 'a[href="/photographer-dashboard"]',
  messagesLink: 'a[href="/messages"]',
  signInButton: 'a[href="/signin"]',
  signUpButton: 'a[href="/signup"]',
  avatarButton: 'button:has(.rounded-full)',
  logoutButton: 'text=Logout',
  profileLink: 'text=Profile',
  settingsLink: 'text=Settings',
  mobileMenuToggle: 'button[aria-label="Toggle navigation"]',
} as const;

// ─── Photographer Dashboard ──────────────────────────────────────
export const DASHBOARD = {
  tabs: {
    overview: 'text=Overview',
    portfolio: 'text=Portfolio',
    reels: 'text=Reels',
    bookings: 'text=Bookings',
    earnings: 'text=Earnings',
    availability: 'text=Availability',
    profile: 'text=Profile',
  },
} as const;

// ─── Booking Request ─────────────────────────────────────────────
export const BOOKING = {
  steps: {
    step1: 'text=Check Availability',
    step2: 'text=Event Details',
    step3: 'text=Your Info',
    step4: 'text=Review & Send',
  },
  nextButton: 'text=Next',
  prevButton: 'text=Previous',
  submitButton: 'text=Send Booking Request',
} as const;

// ─── Common ──────────────────────────────────────────────────────
export const COMMON = {
  loadingSpinner: '.animate-spin',
  loadingText: 'text=Loading...',
  toastContainer: '[data-sonner-toaster]',
} as const;
