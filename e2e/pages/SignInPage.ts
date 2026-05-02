import { type Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SignInPage extends BasePage {
  // Locators
  readonly emailInput = () => this.page.getByPlaceholder('you@example.com');
  readonly passwordInput = () => this.page.getByPlaceholder('••••••••');
  readonly submitButton = () => this.page.getByRole('button', { name: /sign in/i });
  readonly signUpLink = () => this.page.getByRole('link', { name: /sign up/i });
  readonly forgotPasswordLink = () => this.page.getByText(/forgot password/i);
  readonly loadingButton = () => this.page.getByRole('button', { name: /signing in/i });
  readonly heading = () => this.page.getByRole('heading', { name: /sign in/i });

  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    await this.goto('/signin');
  }

  async signIn(email: string, password: string) {
    await this.fillInput(this.emailInput(), email);
    await this.fillInput(this.passwordInput(), password);
    await this.submitButton().click();
  }

  async signInAndWait(email: string, password: string, redirectPath?: string | RegExp) {
    await this.signIn(email, password);
    if (redirectPath) {
      await this.page.waitForURL(redirectPath, { timeout: 15_000 });
    } else {
      await this.page.waitForURL((url) => !url.pathname.includes('/signin'), {
        timeout: 15_000,
      });
    }
    await this.waitForPageLoad();
  }

  async expectFormVisible() {
    await expect(this.heading()).toBeVisible();
    await expect(this.emailInput()).toBeVisible();
    await expect(this.passwordInput()).toBeVisible();
    await expect(this.submitButton()).toBeVisible();
  }

  async expectSignInFailed() {
    const error = this.page.getByText(/sign in failed|invalid|incorrect|error/i);
    await expect(error.first()).toBeVisible({ timeout: 10_000 });
  }

  async expectRedirectedAway() {
    await expect(this.page).not.toHaveURL(/\/signin/, { timeout: 10_000 });
  }
}
