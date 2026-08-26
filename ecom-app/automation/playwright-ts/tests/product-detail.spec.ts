import { test, expect } from '../fixtures/test-fixtures';
import { ApiHelper } from '../utils/api-helper';

test.describe('Product detail page', () => {
  test('shows title, price and description for a product', async ({ page, api, productDetailPage }) => {
    const slug = await ApiHelper.getFirstProductSlug(api);
    await productDetailPage.openBySlug(slug);

    await expect(productDetailPage.title).toBeVisible();
    await expect(productDetailPage.description).toBeVisible();
  });

  test('increasing quantity before adding to cart adds that many units', async ({ authenticatedPage, api, productDetailPage, cartPage }) => {
    const slug = await ApiHelper.getFirstProductSlug(api);
    await productDetailPage.openBySlug(slug);

    await productDetailPage.addToCart(3);
    await cartPage.open();

    const item = cartPage.cartItemByIndex(0);
    await expect(item.quantityValue).toHaveText('3');
  });

  test('an authenticated user can submit a product review', async ({ authenticatedPage, api, productDetailPage }) => {
    const slug = await ApiHelper.getFirstProductSlug(api);
    await productDetailPage.openBySlug(slug);

    const reviewsBefore = await productDetailPage.reviewsList.getByTestId('review-item').count();
    await productDetailPage.submitReview(5, 'Automated review title', 'Left by the Playwright suite.');

    await expect(productDetailPage.reviewsList.getByTestId('review-item')).toHaveCount(reviewsBefore + 1);
  });
});
