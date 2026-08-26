import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class OrderConfirmationPage extends BasePage {
  readonly orderNumber = this.page.getByTestId('order-number');
  readonly confirmationTotal = this.page.getByTestId('confirmation-total');
  readonly viewOrdersLink = this.page.getByTestId('view-orders-link');

  constructor(page: Page) {
    super(page);
  }
}
