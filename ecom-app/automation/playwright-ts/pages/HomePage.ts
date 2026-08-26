import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly heroShopNow = this.page.getByTestId('hero-shop-now');
  readonly dealsGrid = this.page.getByTestId('deals-grid');
  readonly productGrid = this.page.getByTestId('home-product-grid');
  readonly productCards = this.page.getByTestId('product-card');

  constructor(page: Page) {
    super(page);
  }

  async open() {
    await this.goto('/');
  }

  categoryTile(slug: string) {
    return this.page.getByTestId(`category-tile-${slug}`);
  }

  async openFirstProduct() {
    await this.productCards.first().click();
  }
}
