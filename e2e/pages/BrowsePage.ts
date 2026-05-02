import { type Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class BrowsePage extends BasePage {
  readonly searchInput = () => this.page.getByPlaceholder(/search photographers/i).first();
  readonly cityFilter = () => this.page.getByPlaceholder(/city/i).first();
  readonly categorySelect = () =>
    this.page.getByRole('combobox').filter({ hasText: /category|all categories/i }).first();
  readonly ratingFilter = () =>
    this.page.getByRole('combobox').filter({ hasText: /rating/i }).first();
  readonly photographerCards = () =>
    this.page.locator('[class*="PhotographerCard"], [data-testid="photographer-card"]').or(
      this.page.locator('a[href*="/photographer/"]').locator('..'),
    );
  readonly loadMoreButton = () =>
    this.page.getByRole('button', { name: /load more/i });
  readonly noResultsMessage = () =>
    this.page.getByText(/no photographers|no results/i);
  readonly resultsCount = () =>
    this.page.getByText(/showing|results/i).first();

  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    await this.goto('/browse');
  }

  async search(query: string) {
    const input = this.searchInput();
    await this.fillInput(input, query);
    // Debounce fires after 400ms
    await this.page.waitForTimeout(500);
    await this.waitForPageLoad();
  }

  async filterByCity(city: string) {
    await this.fillInput(this.cityFilter(), city);
    await this.page.waitForTimeout(500);
    await this.waitForPageLoad();
  }

  async clearSearch() {
    await this.fillInput(this.searchInput(), '');
    await this.page.waitForTimeout(500);
    await this.waitForPageLoad();
  }

  async getCardCount(): Promise<number> {
    await this.waitForSkeletons();
    return this.photographerCards().count();
  }

  async clickFirstCard() {
    await this.waitForSkeletons();
    const first = this.photographerCards().first();
    await expect(first).toBeVisible();
    await first.click();
    await this.waitForPageLoad();
  }

  async expectCardsLoaded(minCount = 1) {
    await this.waitForSkeletons();
    const count = await this.photographerCards().count();
    expect(count).toBeGreaterThanOrEqual(minCount);
  }

  async expectPageVisible() {
    await this.waitForSkeletons();
    // Either cards or no-results message
    const cards = await this.photographerCards().count();
    const noResults = await this.noResultsMessage().isVisible().catch(() => false);
    expect(cards > 0 || noResults).toBe(true);
  }

  // XSS/injection helper — attempt to inject a script via search
  async attemptXSSSearch() {
    await this.search('<script>alert("xss")</script>');
    // The app should sanitize — no alert should appear
    const dialog = await this.page.waitForEvent('dialog', { timeout: 2_000 }).catch(() => null);
    expect(dialog).toBeNull();
  }

  // SQL injection test
  async attemptSQLInjectionSearch() {
    await this.search("'; DROP TABLE photographers; --");
    // Should not crash, should show 0 results or no error page
    const url = this.page.url();
    expect(url).not.toContain('error');
    await this.waitForPageLoad();
  }
}
