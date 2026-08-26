import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductDetailPage extends BasePage {
  readonly title = this.page.getByTestId('product-detail-title');
  readonly mainImage = this.page.getByTestId('product-main-image');
  readonly stockStatus = this.page.getByTestId('product-stock-status');
  readonly addToCartButton = this.page.getByTestId('pdp-add-to-cart');
  readonly buyNowButton = this.page.getByTestId('pdp-buy-now');
  readonly quantityIncrement = this.page.getByTestId('quantity-increment');
  readonly quantityDecrement = this.page.getByTestId('quantity-decrement');
  readonly quantityValue = this.page.getByTestId('quantity-value');
  readonly description = this.page.getByTestId('product-description');
  readonly reviewsList = this.page.getByTestId('reviews-list');
  readonly reviewForm = this.page.getByTestId('review-form');
  readonly reviewRatingSelect = this.page.getByTestId('review-rating-select');
  readonly reviewTitleInput = this.page.getByTestId('review-title-input');
  readonly reviewBodyInput = this.page.getByTestId('review-body-input');
  readonly reviewSubmitButton = this.page.getByTestId('review-submit-button');
  readonly relatedProducts = this.page.getByTestId('related-products');

  constructor(page: Page) {
    super(page);
  }

  async openBySlug(slug: string) {
    await this.goto(`/product/${slug}`);
  }

  async setQuantity(target: number) {
    const current = Number(await this.quantityValue.innerText());
    const diff = target - current;
    const button = diff > 0 ? this.quantityIncrement : this.quantityDecrement;
    for (let i = 0; i < Math.abs(diff); i++) {
      await button.click();
    }
  }

  async addToCart(quantity = 1) {
    if (quantity > 1) await this.setQuantity(quantity);
    await this.addToCartButton.click();
  }

  async submitReview(rating: number, title: string, body: string) {
    await this.reviewRatingSelect.selectOption(String(rating));
    await this.reviewTitleInput.fill(title);
    await this.reviewBodyInput.fill(body);
    await this.reviewSubmitButton.click();
  }

  async expectOutOfStock() {
    await expect(this.addToCartButton).toBeDisabled();
    await expect(this.stockStatus).toContainText('out of stock');
  }
}
