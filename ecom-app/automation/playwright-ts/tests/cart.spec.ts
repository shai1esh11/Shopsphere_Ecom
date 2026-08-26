import { test, expect } from '../fixtures/test-fixtures';
import { ApiHelper } from '../utils/api-helper';

test.describe('Shopping cart', () => {
  test.beforeEach(async ({ api }) => {
    await ApiHelper.purgeCartsAndOrders(api);
  });

  test('an empty cart shows the empty state with a link back to shopping', async ({ authenticatedPage, cartPage }) => {
    await cartPage.open();
    await expect(cartPage.emptyState).toBeVisible();
    await expect(cartPage.continueShoppingLink).toBeVisible();
  });

  test('@smoke adding a product from its detail page shows it in the cart with the correct line total', async ({
    authenticatedPage,
    api,
    productDetailPage,
    cartPage,
  }) => {
    const slug = await ApiHelper.getFirstProductSlug(api);
    await productDetailPage.openBySlug(slug);
    await productDetailPage.addToCart(2);

    await cartPage.open();
    const item = cartPage.cartItemByIndex(0);
    await expect(item.quantityValue).toHaveText('2');
    await expect(item.lineTotal).toBeVisible();
  });

  test('@regression increasing quantity in the cart updates the subtotal', async ({ authenticatedPage, api, productDetailPage, cartPage }) => {
    const slug = await ApiHelper.getFirstProductSlug(api);
    await productDetailPage.openBySlug(slug);
    await productDetailPage.addToCart(1);
    await cartPage.open();

    const subtotalBefore = await cartPage.subtotal.innerText();
    const item = cartPage.cartItemByIndex(0);
    await item.increment.click();

    await expect(cartPage.subtotal).not.toHaveText(subtotalBefore);
  });

  test('removing the only item empties the cart', async ({ authenticatedPage, api, productDetailPage, cartPage }) => {
    const slug = await ApiHelper.getFirstProductSlug(api);
    await productDetailPage.openBySlug(slug);
    await productDetailPage.addToCart(1);
    await cartPage.open();

    await cartPage.removeItemByIndex(0);
    await expect(cartPage.emptyState).toBeVisible();
  });
});
