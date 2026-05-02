import { type Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class AdminPanelPage extends BasePage {
  // Tabs
  readonly tabs = {
    overview: () => this.page.getByRole('tab', { name: /overview/i }).or(this.page.getByRole('button', { name: /overview/i })).first(),
    users: () => this.page.getByRole('tab', { name: /users/i }).or(this.page.getByRole('button', { name: /users/i })).first(),
    photographers: () => this.page.getByRole('tab', { name: /photographers/i }).or(this.page.getByRole('button', { name: /photographers/i })).first(),
    payments: () => this.page.getByRole('tab', { name: /payments/i }).or(this.page.getByRole('button', { name: /payments/i })).first(),
  };

  // Stats
  readonly totalUsersCount = () => this.page.getByText(/total users/i).first();
  readonly totalBookingsCount = () => this.page.getByText(/total bookings/i).first();

  // Payments
  readonly pendingPayments = () => this.page.getByText(/pending payment|awaiting verification/i);
  readonly confirmPaymentButton = (index = 0) =>
    this.page.getByRole('button', { name: /confirm|approve/i }).nth(index);
  readonly rejectPaymentButton = (index = 0) =>
    this.page.getByRole('button', { name: /reject/i }).nth(index);
  readonly rejectionReasonInput = () =>
    this.page.getByRole('textbox', { name: /reason|rejection/i }).first();
  readonly submitRejectionButton = () =>
    this.page.getByRole('button', { name: /submit|confirm rejection/i });

  // Photographer verification
  readonly verifyPhotographerButton = (index = 0) =>
    this.page.getByRole('button', { name: /verify|verification/i }).nth(index);

  // User management
  readonly userTable = () =>
    this.page.locator('table, [class*="table"]').first();

  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    await this.goto('/admin');
  }

  async clickTab(tab: keyof typeof this.tabs) {
    await this.tabs[tab]().click();
    await this.waitForSkeletons();
  }

  async expectAdminLoaded() {
    await this.waitForSkeletons();
    // Admin-only content
    const adminIndicator = this.page.getByText(/admin|dashboard|platform/i).first();
    await expect(adminIndicator).toBeVisible({ timeout: 10_000 });
  }

  async getPendingPaymentCount(): Promise<number> {
    await this.clickTab('payments');
    return this.pendingPayments().count();
  }

  async confirmFirstPayment() {
    await this.clickTab('payments');
    const btn = this.confirmPaymentButton(0);
    const isVisible = await btn.isVisible().catch(() => false);
    if (!isVisible) return false;
    await btn.click();
    await this.waitForPageLoad();
    return true;
  }

  async rejectFirstPayment(reason = 'Invalid UTR number') {
    await this.clickTab('payments');
    const btn = this.rejectPaymentButton(0);
    const isVisible = await btn.isVisible().catch(() => false);
    if (!isVisible) return false;
    await btn.click();
    // Fill rejection reason if modal appears
    const input = this.rejectionReasonInput();
    if (await input.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await this.fillInput(input, reason);
      await this.submitRejectionButton().click();
    }
    await this.waitForPageLoad();
    return true;
  }
}
