import { test, expect } from '../fixtures/test-fixtures';

test.describe('Order history and account', () => {
  test('account page shows the logged-in user details', async ({ authenticatedPage, page }) => {
    await page.goto('/account');
    await expect(page.getByTestId('account-email')).toContainText('customer@shopsphere.test');
    await expect(page.getByTestId('account-role')).toContainText('Customer');
  });

  test('order history page loads for an authenticated customer', async ({ authenticatedPage, orderHistoryPage }) => {
    await orderHistoryPage.open();
    const hasOrders = await orderHistoryPage.orderItems.first().isVisible().catch(() => false);
    if (!hasOrders) {
      await expect(orderHistoryPage.emptyState).toBeVisible();
    } else {
      await expect(orderHistoryPage.orderItems.first()).toBeVisible();
    }
  });

  test('wishlist page is reachable from the account menu', async ({ authenticatedPage, header, page }) => {
    await page.goto('/');
    await header.accountMenuButton.hover();
    await page.getByTestId('nav-wishlist').click();
    await expect(page).toHaveURL('/wishlist');
  });
});
