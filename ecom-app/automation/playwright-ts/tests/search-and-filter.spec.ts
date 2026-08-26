import { test, expect } from '../fixtures/test-fixtures';

test.describe('Product search, filter and sort', () => {
  test('searching by keyword returns matching results', async ({ homePage, header, productListPage, page }) => {
    await homePage.open();
    await header.search('e'); // broad term guaranteed to hit seeded data

    await expect(page).toHaveURL(/\/search\?q=/);
    await expect(productListPage.productCards.first()).toBeVisible();
  });

  test('searching for a nonsense term shows an empty state', async ({ productListPage }) => {
    await productListPage.openWithQuery('zzznonexistentproductzzz');
    await expect(productListPage.emptyState).toBeVisible();
  });

  test('sorting by price low-to-high orders results ascending', async ({ productListPage, page }) => {
    await productListPage.openWithQuery('e');
    await productListPage.sortBy('price_asc');
    await page.waitForResponse((res) => res.url().includes('/api/products') && res.status() === 200);

    const prices = await productListPage.productCards.getByTestId('price-current').allInnerTexts();
    const numeric = prices.map((p) => Number(p.replace('$', '')));
    const sorted = [...numeric].sort((a, b) => a - b);
    expect(numeric).toEqual(sorted);
  });

  test('filtering by a category from the nav shows only that category', async ({ header, page }) => {
    await page.goto('/');
    const link = await header.categoryLink('electronics');
    await link.click();

    await expect(page).toHaveURL(/category=electronics/);
  });

  test('clearing filters resets the result set', async ({ productListPage }) => {
    await productListPage.openWithQuery('e');
    await productListPage.filterByPriceRange('10', '50');
    await expect(productListPage.clearFiltersButton).toBeVisible();

    await productListPage.clearFiltersButton.click();
    await expect(productListPage.clearFiltersButton).toHaveCount(0);
  });
});
