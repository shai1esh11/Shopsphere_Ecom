import { Page, Locator } from '@playwright/test';

/**
 * Base class every Page Object extends. Centralizes navigation and the
 * toast locator so individual pages don't repeat this boilerplate.
 */
export class BasePage {
  readonly page: Page;
  readonly toast: Locator;

  constructor(page: Page) {
    this.page = page;
    this.toast = page.getByTestId('toast');
  }

  async goto(path: string) {
    await this.page.goto(path);
  }

  async expectToastMessage(message: string) {
    await this.toast.waitFor({ state: 'visible' });
    await this.page.waitForFunction(
      (expected) => document.querySelector('[data-testid="toast"]')?.textContent?.includes(expected),
      message
    );
  }

  locatorByTestId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }
}
