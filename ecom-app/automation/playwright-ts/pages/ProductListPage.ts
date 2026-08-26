import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductListPage extends BasePage {
  readonly heading = this.page.getByTestId('search-results-heading');
  readonly resultsCount = this.page.getByTestId('results-count');
  readonly sortSelect = this.page.getByTestId('sort-select');
  readonly minPriceInput = this.page.getByTestId('min-price-input');
  readonly maxPriceInput = this.page.getByTestId('max-price-input');
  readonly clearFiltersButton = this.page.getByTestId('clear-filters-button');
  readonly productCards = this.page.getByTestId('product-card');
  readonly emptyState = this.page.getByTestId('empty-state');

  constructor(page: Page) {
    super(page);
  }

  async openWithQuery(query: string) {
    await this.goto(`/search?q=${encodeURIComponent(query)}`);
  }

  async sortBy(option: 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'newest') {
    await this.sortSelect.selectOption(option);
  }

  async filterByPriceRange(min?: string, max?: string) {
    if (min !== undefined) {
      await this.minPriceInput.fill(min);
      await this.minPriceInput.blur();
    }
    if (max !== undefined) {
      await this.maxPriceInput.fill(max);
      await this.maxPriceInput.blur();
    }
  }

  async openProductByIndex(index: number) {
    await this.productCards.nth(index).click();
  }

  async getFirstPrice(): Promise<number> {
    const priceText = await this.productCards.first().getByTestId('price-current').innerText();
    return Number(priceText.replace('$', ''));
  }
}
