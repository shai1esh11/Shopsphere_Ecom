import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface AddressInput {
  fullName: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export class CheckoutPage extends BasePage {
  readonly addNewAddressButton = this.page.getByTestId('add-new-address-button');
  readonly addressFullNameInput = this.page.getByTestId('address-fullname-input');
  readonly addressLine1Input = this.page.getByTestId('address-line1-input');
  readonly addressCityInput = this.page.getByTestId('address-city-input');
  readonly addressStateInput = this.page.getByTestId('address-state-input');
  readonly addressPostalInput = this.page.getByTestId('address-postal-input');
  readonly addressCountryInput = this.page.getByTestId('address-country-input');
  readonly saveAddressButton = this.page.getByTestId('save-address-button');
  readonly addressOptions = this.page.getByTestId('address-option');
  readonly cardNumberInput = this.page.getByTestId('card-number-input');
  readonly summarySubtotal = this.page.getByTestId('summary-subtotal');
  readonly summaryShipping = this.page.getByTestId('summary-shipping');
  readonly summaryTax = this.page.getByTestId('summary-tax');
  readonly summaryTotal = this.page.getByTestId('summary-total');
  readonly placeOrderButton = this.page.getByTestId('place-order-button');
  readonly checkoutError = this.page.getByTestId('checkout-error');

  constructor(page: Page) {
    super(page);
  }

  async open() {
    await this.goto('/checkout');
  }

  async fillNewAddress(address: AddressInput) {
    if (await this.addNewAddressButton.isVisible().catch(() => false)) {
      await this.addNewAddressButton.click();
    }
    await this.addressFullNameInput.fill(address.fullName);
    await this.addressLine1Input.fill(address.line1);
    await this.addressCityInput.fill(address.city);
    await this.addressStateInput.fill(address.state);
    await this.addressPostalInput.fill(address.postalCode);
    await this.addressCountryInput.fill(address.country);
    await this.saveAddressButton.click();
  }

  async placeOrder() {
    await this.placeOrderButton.click();
  }

  async expectTotalGreaterThanSubtotal() {
    const subtotal = Number((await this.summarySubtotal.innerText()).replace('$', ''));
    const total = Number((await this.summaryTotal.innerText()).replace('$', ''));
    expect(total).toBeGreaterThanOrEqual(subtotal);
  }
}
