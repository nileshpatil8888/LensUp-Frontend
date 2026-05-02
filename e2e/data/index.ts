/**
 * Test data factories for Snapzera E2E tests.
 * Generates realistic, unique test data to avoid collisions between test runs.
 */

const RUN_ID = Date.now();

// ─── User factories ────────────────────────────────────────────────────────

export const TestUsers = {
  /** Pre-seeded CLIENT account (must exist in the test database). */
  client: {
    email: 'testclient@snapzera.com',
    password: 'Test@1234',
    firstName: 'Test',
    lastName: 'Client',
    role: 'CLIENT' as const,
  },

  /** Pre-seeded PHOTOGRAPHER account (must exist in the test database). */
  photographer: {
    email: 'testphoto@snapzera.com',
    password: 'Test@1234',
    firstName: 'Test',
    lastName: 'Photo',
    role: 'PHOTOGRAPHER' as const,
    photographerId: '00000000-0000-0000-0000-000000000001',
  },

  /** Pre-seeded ADMIN account. */
  admin: {
    email: 'testadmin@snapzera.com',
    password: 'Test@1234',
    firstName: 'Test',
    lastName: 'Admin',
    role: 'ADMIN' as const,
  },

  /** Generate a unique new-user payload for registration tests. */
  newClient: (suffix?: string) => ({
    email: `e2e_client_${suffix ?? RUN_ID}@snapzera.com`,
    password: 'Test@1234',
    firstName: 'E2E',
    lastName: 'Client',
    role: 'CLIENT' as const,
  }),

  newPhotographer: (suffix?: string) => ({
    email: `e2e_photo_${suffix ?? RUN_ID}@snapzera.com`,
    password: 'Test@1234',
    firstName: 'E2E',
    lastName: 'Photographer',
    role: 'PHOTOGRAPHER' as const,
  }),
};

// ─── Booking factories ─────────────────────────────────────────────────────

export const TestBookings = {
  validRequest: {
    eventType: 'PORTRAIT',
    location: 'Koregaon Park, Pune',
    message: 'E2E test booking — automated test run, please ignore.',
    budget: '15000-50000',
  },

  weddingRequest: {
    eventType: 'WEDDING',
    location: 'The Corinthians, Pune',
    message: 'Looking for a wedding photographer for our special day.',
    budget: '50000-100000',
  },

  minimalRequest: {
    eventType: 'PORTRAIT',
    location: 'Test City',
    message: 'Test',
    budget: '0-15000',
  },
};

// ─── Post factories ────────────────────────────────────────────────────────

export const TestPosts = {
  validComment: `E2E test comment ${RUN_ID}`,
  longComment: 'A'.repeat(500),
  xssAttempt: '<script>alert("xss")</script>',
  sqlInjection: "'; DROP TABLE posts; --",
  emojiComment: '📸 Great shot! 🌟',
};

// ─── Review factories ──────────────────────────────────────────────────────

export const TestReviews = {
  fiveStar: {
    rating: 5,
    comment: `Excellent photographer! E2E test review ${RUN_ID}`,
  },
  oneStar: {
    rating: 1,
    comment: `Did not meet expectations. E2E test ${RUN_ID}`,
  },
  emptyComment: {
    rating: 4,
    comment: '',
  },
};

// ─── Search factories ──────────────────────────────────────────────────────

export const TestSearches = {
  validCity: 'Pune',
  validCategory: 'Wedding',
  noResults: 'zzzznonexistentcityzzzz',
  xssPayload: '<script>alert(1)</script>',
  sqlPayload: "'; DROP TABLE photographers; --",
  longQuery: 'a'.repeat(300),
};

// ─── API response mocks ────────────────────────────────────────────────────

export const MockResponses = {
  photographerList: {
    content: [
      {
        id: '00000000-0000-0000-0000-000000000001',
        userId: 1,
        displayName: 'Test Photographer',
        bio: 'Professional photographer based in Pune',
        city: 'Pune',
        state: 'Maharashtra',
        categories: ['WEDDING', 'PORTRAIT'],
        startingPrice: 15000,
        maxPrice: 50000,
        rating: 4.8,
        averageRating: 4.8,
        totalReviews: 42,
        isVerified: true,
        profilePhotoUrl: null,
        portfolioImages: [],
      },
    ],
    totalElements: 1,
    totalPages: 1,
    number: 0,
    size: 12,
  },

  bookingInitiated: {
    bookingId: 'test-booking-uuid',
    qrCodeBase64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    upiLink: 'upi://pay?pa=test@upi&pn=Snapzera&am=15000&tn=Booking%20Payment',
    maskedUpiId: 'test****@upi',
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    amount: 15000,
    bookingStatus: 'AWAITING_PAYMENT',
  },

  feedPosts: {
    content: [],
    totalElements: 0,
    totalPages: 0,
    number: 0,
    size: 10,
  },

  authSignIn: (role: 'CLIENT' | 'PHOTOGRAPHER' | 'ADMIN' = 'CLIENT') => ({
    userId: 99,
    email: `mock_${role.toLowerCase()}@snapzera.com`,
    firstName: 'Mock',
    lastName: role,
    role,
    token: 'mock.jwt.token',
  }),

  notFound: { status: 404, error: 'Not Found', message: 'Resource not found' },
  unauthorized: { status: 401, error: 'Unauthorized', message: 'Token expired or missing' },
  forbidden: { status: 403, error: 'Forbidden', message: 'You do not have permission' },
  serverError: { status: 500, error: 'Internal Server Error', message: 'Something went wrong' },
};
