import { test, expect } from '../fixtures/test-fixtures';

test.describe('Admin area', () => {
  test('a non-admin user is redirected away from /admin', async ({ authenticatedPage, page }) => {
    await page.goto('/admin');
    await expect(page).not.toHaveURL(/\/admin$/);
  });

  test('an admin can see the dashboard and its tabs', async ({ adminPage, page }) => {
    await page.goto('/admin');
    await expect(page.getByTestId('admin-dashboard-page')).toBeVisible();
    await expect(page.getByTestId('admin-tab-products')).toBeVisible();
    await expect(page.getByTestId('admin-tab-orders')).toBeVisible();
  });

  test('an admin can create a new product', async ({ adminPage, page }) => {
    await page.goto('/admin/products');
    await page.getByTestId('admin-toggle-product-form').click();

    await page.getByTestId('admin-product-title-input').fill('Automation Test Widget');
    await page.getByTestId('admin-product-description-input').fill('Created by the Playwright admin spec.');
    await page.getByTestId('admin-product-brand-input').fill('QA Labs');
    await page.getByTestId('admin-product-category-select').selectOption({ index: 1 });
    await page.getByTestId('admin-product-price-input').fill('19.99');
    await page.getByTestId('admin-product-stock-input').fill('25');
    await page.getByTestId('admin-product-image-input').fill('https://picsum.photos/seed/automation/600/600');
    await page.getByTestId('admin-product-submit-button').click();

    await expect(page.getByTestId('admin-products-table')).toContainText('Automation Test Widget');
  });

  test('an admin can update an order status', async ({ adminPage, page }) => {
    await page.goto('/admin/orders');
    const firstRow = page.getByTestId('admin-order-row').first();
    if (await firstRow.count() === 0) test.skip(true, 'No orders exist yet to update');

    const statusSelect = firstRow.getByTestId('admin-order-status-select');
    await statusSelect.selectOption('SHIPPED');
    await expect(statusSelect).toHaveValue('SHIPPED');
  });

  test('Test @sigma', async ({page}) => {

        await page.goto('/admin/orders');

  });

});
