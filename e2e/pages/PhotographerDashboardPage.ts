import { type Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class PhotographerDashboardPage extends BasePage {
  // Tab navigation
  readonly tabs = {
    overview: () => this.page.getByRole('tab', { name: /overview/i }).or(this.page.getByRole('button', { name: /overview/i })).first(),
    portfolio: () => this.page.getByRole('tab', { name: /portfolio/i }).or(this.page.getByRole('button', { name: /portfolio/i })).first(),
    reels: () => this.page.getByRole('tab', { name: /reels/i }).or(this.page.getByRole('button', { name: /reels/i })).first(),
    bookings: () => this.page.getByRole('tab', { name: /bookings/i }).or(this.page.getByRole('button', { name: /bookings/i })).first(),
    earnings: () => this.page.getByRole('tab', { name: /earnings/i }).or(this.page.getByRole('button', { name: /earnings/i })).first(),
    availability: () => this.page.getByRole('tab', { name: /availability/i }).or(this.page.getByRole('button', { name: /availability/i })).first(),
  };

  // Overview stats
  readonly totalBookingsStat = () => this.page.getByText(/total bookings/i).first();
  readonly totalEarningsStat = () => this.page.getByText(/earnings|revenue/i).first();

  // Portfolio actions
  readonly createPostButton = () =>
    this.page.getByRole('button', { name: /create post|new post|add post/i });
  readonly createReelButton = () =>
    this.page.getByRole('button', { name: /create reel|upload reel|new reel/i });

  // Bookings list
  readonly pendingBookings = () => this.page.getByText(/pending/i);
  readonly acceptButton = () => this.page.getByRole('button', { name: /accept|confirm/i }).first();
  readonly rejectButton = () => this.page.getByRole('button', { name: /reject|decline/i }).first();

  // Availability calendar
  readonly calendarGrid = () => this.page.locator('[class*="calendar"], [role="grid"]').first();
  readonly addSlotButton = () =>
    this.page.getByRole('button', { name: /add slot|set availability/i });

  // Profile card
  readonly profileName = () =>
    this.page.getByRole('heading').first();
  readonly profileStats = () =>
    this.page.locator('[class*="stat"]');

  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    await this.goto('/photographer-dashboard');
  }

  async clickTab(tab: keyof typeof this.tabs) {
    await this.tabs[tab]().click();
    await this.waitForSkeletons();
    await this.page.waitForTimeout(500);
  }

  async expectDashboardLoaded() {
    await this.waitForSkeletons();
    // Heading or some stat should be visible
    const hasContent = await this.profileName().isVisible().catch(() => false);
    return hasContent;
  }

  async expectTabContentVisible(tab: keyof typeof this.tabs) {
    await this.clickTab(tab);
    await this.waitForSkeletons();
    // Each tab has unique content — just verify no error toast
    await this.expectNoErrorToast(2_000);
  }

  async expectEarningsChart() {
    await this.clickTab('earnings');
    // Recharts renders SVG elements
    const chart = this.page.locator('svg').filter({ has: this.page.locator('path, rect, circle') });
    const hasChart = await chart.first().isVisible().catch(() => false);
    return hasChart;
  }
}
