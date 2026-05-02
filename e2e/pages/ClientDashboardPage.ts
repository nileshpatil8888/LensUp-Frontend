import { type Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ClientDashboardPage extends BasePage {
  // Tabs
  readonly allTab = () => this.page.getByRole('tab', { name: /all/i }).or(
    this.page.getByRole('button', { name: /all/i }),
  ).first();
  readonly upcomingTab = () => this.page.getByRole('tab', { name: /upcoming/i }).or(
    this.page.getByRole('button', { name: /upcoming/i }),
  ).first();
  readonly completedTab = () => this.page.getByRole('tab', { name: /completed/i }).or(
    this.page.getByRole('button', { name: /completed/i }),
  ).first();

  // Booking cards
  readonly bookingCards = () => this.page.locator('[class*="booking"], [class*="Booking"]').filter({
    has: this.page.locator('button, a'),
  });
  readonly emptyState = () => this.page.getByText(/no bookings|no upcoming/i);
  readonly pageHeading = () => this.page.getByRole('heading', { name: /bookings|my bookings/i });

  // Booking actions
  readonly cancelButton = (index = 0) =>
    this.page.getByRole('button', { name: /cancel/i }).nth(index);
  readonly reviewButton = (index = 0) =>
    this.page.getByRole('button', { name: /leave review|review/i }).nth(index);

  // Review modal
  readonly reviewStars = () => this.page.locator('[class*="star"], [aria-label*="star"]');
  readonly reviewCommentInput = () =>
    this.page.getByRole('textbox', { name: /review|comment/i }).first();
  readonly submitReviewButton = () =>
    this.page.getByRole('button', { name: /submit review/i });

  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    await this.goto('/bookings');
  }

  async switchTab(tab: 'all' | 'upcoming' | 'completed') {
    const tabMap = { all: this.allTab, upcoming: this.upcomingTab, completed: this.completedTab };
    await tabMap[tab]().click();
    await this.waitForSkeletons();
  }

  async getBookingCount(): Promise<number> {
    await this.waitForSkeletons();
    return this.bookingCards().count();
  }

  async expectPageLoaded() {
    await this.waitForSkeletons();
    const count = await this.bookingCards().count();
    const isEmpty = await this.emptyState().isVisible().catch(() => false);
    expect(count > 0 || isEmpty).toBe(true);
  }

  async expectBookingStatus(status: string) {
    await expect(this.page.getByText(new RegExp(status, 'i')).first()).toBeVisible({
      timeout: 8_000,
    });
  }
}
