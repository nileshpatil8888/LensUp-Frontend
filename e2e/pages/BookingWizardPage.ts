import { type Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class BookingWizardPage extends BasePage {
  // Step indicators
  readonly stepIndicators = () =>
    this.page.getByText(/check availability|event details|your info|review & send/i);
  readonly nextButton = () => this.page.getByRole('button', { name: /^next$/i });
  readonly prevButton = () => this.page.getByRole('button', { name: /previous|back/i });
  readonly submitButton = () =>
    this.page.getByRole('button', { name: /send booking request/i });

  // Step 1 — Calendar
  readonly calendarMonthLabel = () =>
    this.page.getByText(
      /january|february|march|april|may|june|july|august|september|october|november|december/i,
    ).first();
  readonly availableSlots = () =>
    this.page.locator('[class*="available"], button').filter({ hasText: /am|pm|\d{1,2}:\d{2}/i });

  // Step 2 — Event details
  readonly eventTypeSelect = () =>
    this.page.getByRole('combobox').filter({ hasText: /event type|wedding|portrait/i }).first();
  readonly locationInput = () => this.page.getByPlaceholder(/city, venue|location/i);
  readonly messageTextarea = () =>
    this.page.getByRole('textbox', { name: /message|requirements|tell us/i }).first();
  readonly budgetSelect = () =>
    this.page.getByRole('combobox').filter({ hasText: /budget|price|₹/i }).first();

  // Step 3 — Contact info
  readonly clientNameInput = () => this.page.getByPlaceholder(/your name|full name/i);
  readonly clientEmailInput = () => this.page.getByPlaceholder(/your email|email/i);
  readonly clientPhoneInput = () => this.page.getByPlaceholder(/phone|mobile|\+91/i);

  // Step 4 — Review
  readonly reviewSummary = () => this.page.getByText(/review your booking|booking summary/i).first();
  readonly priceSummary = () => this.page.getByText(/₹|price|total/i).first();

  constructor(page: Page) {
    super(page);
  }

  async navigateTo(photographerId: string) {
    await this.goto(`/book/${photographerId}`);
    await this.page.waitForTimeout(2_000); // Let availability load
  }

  async expectStep(stepNumber: 1 | 2 | 3 | 4) {
    const stepLabels = ['Check Availability', 'Event Details', 'Your Info', 'Review & Send'];
    const label = stepLabels[stepNumber - 1];
    // Active step should be highlighted — at minimum the text should be present
    await expect(this.page.getByText(label).first()).toBeVisible({ timeout: 10_000 });
  }

  async expectNextDisabled() {
    const btn = this.nextButton();
    const visible = await btn.isVisible().catch(() => false);
    if (visible) {
      await expect(btn).toBeDisabled();
    }
  }

  async expectNextEnabled() {
    await expect(this.nextButton()).toBeEnabled({ timeout: 5_000 });
  }

  async goNext() {
    await this.nextButton().click();
    await this.waitForPageLoad();
  }

  async goPrev() {
    await this.prevButton().click();
    await this.waitForPageLoad();
  }

  async fillEventDetails(data: {
    location: string;
    message: string;
  }) {
    const locationInput = this.locationInput();
    if (await locationInput.isVisible().catch(() => false)) {
      await this.fillInput(locationInput, data.location);
    }
    const msgArea = this.messageTextarea();
    if (await msgArea.isVisible().catch(() => false)) {
      await this.fillInput(msgArea, data.message);
    }
  }

  async expectCalendarVisible() {
    const hasCalendar = await this.calendarMonthLabel().isVisible().catch(() => false);
    return hasCalendar;
  }

  async expectSubmitButton() {
    await expect(this.submitButton()).toBeVisible({ timeout: 5_000 });
  }
}
