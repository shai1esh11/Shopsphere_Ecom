import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class OrderHistoryPage extends BasePage {
  readonly orderItems = this.page.getByTestId('order-history-item');
  readonly emptyState = this.page.getByTestId('empty-state');

  constructor(page: Page) {
    super(page);
  }

  async open() {
    await this.goto('/orders');
  }

  orderByIndex(index: number) {
    const row = this.orderItems.nth(index);
    return {
      row,
      number: row.getByTestId('order-history-number'),
      total: row.getByTestId('order-history-total'),
      status: row.getByTestId('order-status-badge'),
    };
  }
}
