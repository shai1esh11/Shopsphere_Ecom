# ShopSphere — Playwright TypeScript Automation

Page Object Model suite covering the ShopSphere storefront: auth, search/filter/sort,
product detail + reviews, cart, checkout/order placement, and the admin area.

## Structure

```
pages/        Page Objects (one class per page) + HeaderComponent (shared nav)
fixtures/     test-fixtures.ts — wires POM classes into `test`, plus
              authenticatedPage/adminPage fixtures that log in via the API
              (skipping the UI form) and an `api` fixture for direct backend calls
utils/        api-helper.ts (backend calls: login, reset DB, purge carts/orders),
              test-data.ts (test data builders)
tests/        *.spec.ts — the actual test cases, grouped by feature
```

## Setup

```bash
cp .env.example .env
npm install
npx playwright install --with-deps
```

Make sure the backend (`:4000`) and frontend (`:5173`) are running first.

## Run

```bash
npm test                 # headless, all browsers/projects
npm run test:headed      # see the browser
npm run test:ui          # Playwright's interactive UI mode
npx playwright test tests/cart.spec.ts   # a single file
npm run report           # open the last HTML report
```

## Design notes

- `authenticatedPage` / `adminPage` fixtures log in through the API and inject tokens into
  `localStorage` before the app loads, so most specs don't waste time walking the login form —
  `auth.spec.ts` is the one file that exercises the login/signup UI directly.
- `ApiHelper.resetDatabase` / `purgeCartsAndOrders` hit the backend's non-production
  `/api/test` routes so tests start from known state instead of depending on run order.
- Every locator goes through `data-testid`, matching the attributes already on the frontend
  components — no CSS/text selectors that would break on copy or style changes.
