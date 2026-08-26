import { test, expect } from '../fixtures/test-fixtures';
import { ApiHelper } from '../utils/api-helper';
import { SAMPLE_ADDRESS } from '../utils/test-data';

test.describe('Checkout and order placement', () => {
  test.beforeEach(async ({ api }) => {
    await ApiHelper.purgeCartsAndOrders(api);
  });

  test('completing checkout places an order and shows the confirmation page', async ({
    authenticatedPage,
    api,
    productDetailPage,
    cartPage,
    checkoutPage,
    orderConfirmationPage,
    page,
  }) => {
    const slug = await ApiHelper.getFirstProductSlug(api);
    await productDetailPage.openBySlug(slug);
    await productDetailPage.addToCart(1);

    await cartPage.open();
    await cartPage.proceedToCheckout();

    await checkoutPage.open();
    if (await checkoutPage.addressOptions.count() === 0) {
      await checkoutPage.fillNewAddress(SAMPLE_ADDRESS);
    }
    await checkoutPage.expectTotalGreaterThanSubtotal();
    await checkoutPage.placeOrder();

    await expect(page).toHaveURL(/\/order-confirmation\//);
    await expect(orderConfirmationPage.orderNumber).toBeVisible();
  });

  test('order summary tax and total reflect the cart subtotal', async ({
    authenticatedPage,
    api,
    productDetailPage,
    cartPage,
    checkoutPage,
  }) => {
    const slug = await ApiHelper.getFirstProductSlug(api);
    await productDetailPage.openBySlug(slug);
    await productDetailPage.addToCart(1);

    await checkoutPage.open();
    const subtotalText = await checkoutPage.summarySubtotal.innerText();
    const subtotal = Number(subtotalText.replace('$', ''));
    const taxText = await checkoutPage.summaryTax.innerText();
    const tax = Number(taxText.replace('$', ''));

    expect(tax).toBeCloseTo(subtotal * 0.08, 1);
  });

  test('a placed order appears in order history', async ({
    authenticatedPage,
    api,
    productDetailPage,
    cartPage,
    checkoutPage,
    orderHistoryPage,
  }) => {
    const slug = await ApiHelper.getFirstProductSlug(api);
    await productDetailPage.openBySlug(slug);
    await productDetailPage.addToCart(1);

    await checkoutPage.open();
    if (await checkoutPage.addressOptions.count() === 0) {
      await checkoutPage.fillNewAddress(SAMPLE_ADDRESS);
    }
    await checkoutPage.placeOrder();

    await orderHistoryPage.open();
    await expect(orderHistoryPage.orderItems.first()).toBeVisible();
  });
});
