import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly cartItems = this.page.getByTestId('cart-item');
  readonly subtotal = this.page.getByTestId('cart-subtotal');
  readonly checkoutButton = this.page.getByTestId('proceed-to-checkout-button');
  readonly emptyState = this.page.getByTestId('empty-state');
  readonly continueShoppingLink = this.page.getByTestId('continue-shopping-link');

  constructor(page: Page) {
    super(page);
  }

  async open() {
    await this.goto('/cart');
  }

  cartItemByIndex(index: number) {
    const row = this.cartItems.nth(index);
    return {
      row,
      title: row.getByTestId('cart-item-title'),
      lineTotal: row.getByTestId('cart-item-line-total'),
      removeButton: row.getByTestId('cart-item-remove'),
      quantityValue: row.getByTestId('quantity-value'),
      increment: row.getByTestId('quantity-increment'),
      decrement: row.getByTestId('quantity-decrement'),
    };
  }

  async removeItemByIndex(index: number) {
    await this.cartItemByIndex(index).removeButton.click();
  }

  async proceedToCheckout() {
    await this.checkoutButton.click();
  }

  async expectItemCount(count: number) {
    await expect(this.cartItems).toHaveCount(count);
  }
}
