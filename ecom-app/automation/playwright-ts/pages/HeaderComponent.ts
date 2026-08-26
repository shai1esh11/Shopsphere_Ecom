import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * The header/nav is present on every page, so it's modeled as a small
 * reusable component rather than duplicated across every Page Object.
 */
export class HeaderComponent extends BasePage {
  readonly searchInput = this.page.getByTestId('search-input');
  readonly searchSubmit = this.page.getByTestId('search-submit');
  readonly cartLink = this.page.getByTestId('cart-link');
  readonly cartCount = this.page.getByTestId('cart-count');
  readonly loginNavLink = this.page.getByTestId('nav-login');
  readonly accountMenuButton = this.page.getByTestId('account-menu-button');
  readonly logoutButton = this.page.getByTestId('logout-button');
  readonly logoLink = this.page.getByTestId('logo-link');

  constructor(page: Page) {
    super(page);
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.searchSubmit.click();
  }

  async goToCart() {
    await this.cartLink.click();
  }

  async categoryLink(slug: string) {
    return this.page.getByTestId(`nav-category-${slug}`);
  }

  async logout() {
    await this.accountMenuButton.hover();
    await this.logoutButton.click();
  }
}
