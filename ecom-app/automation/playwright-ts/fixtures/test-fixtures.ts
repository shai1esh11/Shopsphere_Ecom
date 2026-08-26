import { test as base, expect, APIRequestContext, Page } from '@playwright/test';
import { ApiHelper } from '../utils/api-helper';
import { KNOWN_CUSTOMER, KNOWN_ADMIN } from '../utils/test-data';

import { HeaderComponent } from '../pages/HeaderComponent';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';
import { ProductListPage } from '../pages/ProductListPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OrderHistoryPage } from '../pages/OrderHistoryPage';
import { OrderConfirmationPage } from '../pages/OrderConfirmationPage';

type Pages = {
  header: HeaderComponent;
  homePage: HomePage;
  loginPage: LoginPage;
  signupPage: SignupPage;
  productListPage: ProductListPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  orderHistoryPage: OrderHistoryPage;
  orderConfirmationPage: OrderConfirmationPage;
};

type AuthFixtures = {
  api: APIRequestContext;
  /** Page that is already authenticated as the seeded customer, no UI login required. */
  authenticatedPage: Page;
  /** Page that is already authenticated as the seeded admin. */
  adminPage: Page;
};

/**
 * Logs a page in "for free" by hitting the API directly and writing the
 * resulting tokens into localStorage before the app loads — the same
 * mechanism CartContext/AuthContext already read from. This keeps most
 * specs from having to walk the login form just to get to the feature
 * under test.
 */
async function loginViaApi(page: Page, api: APIRequestContext, email: string, password: string) {
  const { user, accessToken, refreshToken } = await ApiHelper.login(api, email, password);
  await page.addInitScript(
    ([user, accessToken, refreshToken]) => {
      window.localStorage.setItem('user', JSON.stringify(user));
      window.localStorage.setItem('accessToken', accessToken as string);
      window.localStorage.setItem('refreshToken', refreshToken as string);
    },
    [user, accessToken, refreshToken]
  );
  await page.goto('/');
}

export const test = base.extend<Pages & AuthFixtures>({
  api: async ({}, use) => {
    const api = await ApiHelper.create();
    await use(api);
    await api.dispose();
  },

  authenticatedPage: async ({ page, api }, use) => {
    await loginViaApi(page, api, KNOWN_CUSTOMER.email, KNOWN_CUSTOMER.password);
    await use(page);
  },

  adminPage: async ({ page, api }, use) => {
    await loginViaApi(page, api, KNOWN_ADMIN.email, KNOWN_ADMIN.password);
    await use(page);
  },

  header: async ({ page }, use) => use(new HeaderComponent(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signupPage: async ({ page }, use) => use(new SignupPage(page)),
  productListPage: async ({ page }, use) => use(new ProductListPage(page)),
  productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  orderHistoryPage: async ({ page }, use) => use(new OrderHistoryPage(page)),
  orderConfirmationPage: async ({ page }, use) => use(new OrderConfirmationPage(page)),
});

export { expect };
