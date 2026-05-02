import { type Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SignUpPage extends BasePage {
  readonly firstNameInput = () => this.page.getByPlaceholder('John');
  readonly lastNameInput = () => this.page.getByPlaceholder('Doe');
  readonly emailInput = () => this.page.getByPlaceholder('you@example.com');
  readonly passwordInput = () => this.page.getByPlaceholder(/min 8 characters/i);
  readonly submitButton = () => this.page.getByRole('button', { name: /create account|sign up/i });
  readonly clientRoleButton = () => this.page.getByRole('button', { name: /^client$/i });
  readonly photographerRoleButton = () => this.page.getByRole('button', { name: /^photographer$/i });
  readonly signInLink = () => this.page.getByRole('link', { name: /sign in/i });
  readonly heading = () => this.page.getByRole('heading', { name: /create account/i });
  readonly loadingButton = () => this.page.getByRole('button', { name: /creating|signing up/i });

  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    await this.goto('/signup');
  }

  async selectRole(role: 'CLIENT' | 'PHOTOGRAPHER') {
    if (role === 'CLIENT') {
      await this.clientRoleButton().click();
    } else {
      await this.photographerRoleButton().click();
    }
  }

  async fillForm(data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role?: 'CLIENT' | 'PHOTOGRAPHER';
  }) {
    if (data.role) await this.selectRole(data.role);
    await this.fillInput(this.firstNameInput(), data.firstName);
    await this.fillInput(this.lastNameInput(), data.lastName);
    await this.fillInput(this.emailInput(), data.email);
    await this.fillInput(this.passwordInput(), data.password);
  }

  async submit() {
    await this.submitButton().click();
  }

  async signUp(data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role?: 'CLIENT' | 'PHOTOGRAPHER';
  }) {
    await this.fillForm(data);
    await this.submit();
  }

  async expectFormVisible() {
    await expect(this.heading()).toBeVisible();
    await expect(this.firstNameInput()).toBeVisible();
    await expect(this.lastNameInput()).toBeVisible();
    await expect(this.emailInput()).toBeVisible();
    await expect(this.passwordInput()).toBeVisible();
  }

  async expectRegistrationSuccess() {
    // After successful signup, user is redirected away
    await this.page.waitForURL((url) => !url.pathname.includes('/signup'), { timeout: 15_000 });
  }

  async expectValidationError(text: string | RegExp) {
    const error = this.page.getByText(text);
    await expect(error.first()).toBeVisible({ timeout: 5_000 });
  }
}
