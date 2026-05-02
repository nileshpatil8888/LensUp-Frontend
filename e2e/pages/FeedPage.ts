import { type Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class FeedPage extends BasePage {
  readonly posts = () => this.page.locator('[class*="post"], article').filter({
    has: this.page.locator('img, video'),
  });
  readonly likeButtons = () =>
    this.page.getByRole('button', { name: /like|heart/i }).or(
      this.page.locator('[aria-label*="like"]'),
    );
  readonly commentButtons = () =>
    this.page.getByRole('button', { name: /comment/i }).or(
      this.page.locator('[aria-label*="comment"]'),
    );
  readonly shareButtons = () =>
    this.page.getByRole('button', { name: /share/i }).or(
      this.page.locator('[aria-label*="share"]'),
    );
  readonly bookmarkButtons = () =>
    this.page.getByRole('button', { name: /save|bookmark/i }).or(
      this.page.locator('[aria-label*="save"], [aria-label*="bookmark"]'),
    );
  readonly commentInput = () =>
    this.page.getByPlaceholder(/add a comment|write a comment/i).first();
  readonly commentSubmitButton = () =>
    this.page.getByRole('button', { name: /post|submit comment/i }).first();
  readonly createPostButton = () =>
    this.page.getByRole('button', { name: /create post|new post/i });
  readonly loadingIndicator = () => this.page.locator('.animate-spin').first();
  readonly emptyFeed = () => this.page.getByText(/no posts|feed is empty/i);

  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    await this.goto('/feed');
  }

  async waitForFeedLoad() {
    await this.waitForSkeletons();
    await this.waitForSpinners();
  }

  async getPostCount(): Promise<number> {
    await this.waitForFeedLoad();
    return this.posts().count();
  }

  async likeFirstPost() {
    await this.waitForFeedLoad();
    const btn = this.likeButtons().first();
    const isVisible = await btn.isVisible().catch(() => false);
    if (!isVisible) return false;
    // Capture like count before
    const beforeText = await btn.textContent().catch(() => '');
    await btn.click();
    await this.page.waitForTimeout(500); // optimistic update
    return true;
  }

  async openFirstComment() {
    const btn = this.commentButtons().first();
    const isVisible = await btn.isVisible().catch(() => false);
    if (!isVisible) return false;
    await btn.click();
    await this.page.waitForTimeout(300);
    return true;
  }

  async postComment(text: string) {
    const input = this.commentInput();
    await this.fillInput(input, text);
    await this.commentSubmitButton().click();
    await this.page.waitForTimeout(800);
  }

  async scrollAndLoadMore() {
    const beforeCount = await this.getPostCount();
    await this.scrollToBottom();
    await this.page.waitForTimeout(1_500); // wait for lazy load
    await this.waitForSpinners();
    const afterCount = await this.getPostCount();
    return afterCount > beforeCount;
  }

  async expectFeedLoaded() {
    await this.waitForFeedLoad();
    const count = await this.posts().count();
    const isEmpty = await this.emptyFeed().isVisible().catch(() => false);
    expect(count > 0 || isEmpty).toBe(true);
  }
}
