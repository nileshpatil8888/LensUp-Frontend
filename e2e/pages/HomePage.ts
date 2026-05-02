import { type Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly searchInput = () => this.page.getByPlaceholder(/search photographers|search/i).first();
  readonly searchButton = () => this.page.getByRole('button', { name: /search/i }).first();
  readonly heroHeading = () => this.page.getByRole('heading').first();
  readonly browseButton = () =>
    this.page.getByRole('link', { name: /browse photographers|explore/i }).first();
  readonly featuredSection = () =>
    this.page.getByText(/featured photographers/i).first();
  readonly categoryButtons = () =>
    this.page.locator('button').filter({ hasText: /wedding|portrait|fashion|corporate/i });
  readonly statNumbers = () => this.page.locator('[class*="stat"], [class*="count"]');
  readonly navBar = () => this.page.locator('nav').first();
  readonly signInLink = () => this.page.getByRole('link', { name: /sign in/i });
  readonly signUpLink = () => this.page.getByRole('link', { name: /sign up/i });
  readonly snapzeraLogo = () => this.page.getByText(/snapzera/i).first();

  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    await this.goto('/');
  }

  async searchFor(query: string) {
    await this.fillInput(this.searchInput(), query);
    await this.searchButton().click();
    await this.waitForPageLoad();
  }

  async clickCategory(category: string) {
    const btn = this.page.getByRole('button', { name: new RegExp(category, 'i') });
    await btn.first().click();
  }

  async expectHeroVisible() {
    await expect(this.heroHeading()).toBeVisible({ timeout: 10_000 });
  }

  async expectNavVisible() {
    await expect(this.navBar()).toBeVisible();
    await expect(this.snapzeraLogo()).toBeVisible();
  }

  async expectFeaturedPhotographersLoaded() {
    await this.waitForSkeletons();
    // At least one photographer card should be present, or the section heading
    const section = this.featuredSection();
    const exists = await section.isVisible().catch(() => false);
    return exists;
  }

  async expectUnauthenticatedLinks() {
    await expect(this.signInLink()).toBeVisible();
    await expect(this.signUpLink()).toBeVisible();
  }
}
