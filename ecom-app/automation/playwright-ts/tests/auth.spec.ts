import { test, expect } from '../fixtures/test-fixtures';
import { KNOWN_CUSTOMER, newCustomer } from '../utils/test-data';

test.describe('Authentication', () => {
  test('a new user can sign up and lands authenticated on the home page', async ({ page, signupPage, header }) => {
    const customer = newCustomer();
    await signupPage.open();
    await signupPage.signup(customer);

    await expect(page).toHaveURL('/');
    await expect(header.accountMenuButton).toContainText(customer.firstName);
  });

  test('a known user can log in with valid credentials', async ({ page, loginPage, header }) => {
    await loginPage.open();
    await loginPage.login(KNOWN_CUSTOMER.email, KNOWN_CUSTOMER.password);

    await expect(page).toHaveURL('/');
    await expect(header.accountMenuButton).toBeVisible();
  });

  test('login fails with an incorrect password', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(KNOWN_CUSTOMER.email, 'wrong-password');

    await loginPage.expectLoginError('incorrect');
  });

  test('a logged-in user can log out', async ({ authenticatedPage, header }) => {
    await authenticatedPage.goto('/');
    await header.logout();

    await expect(header.loginNavLink).toBeVisible();
  });

  test('checkout redirects an unauthenticated user to login', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page).toHaveURL(/\/login/);
  });
});
