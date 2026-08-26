# ShopSphere — RestAssured API Automation

Java + TestNG + RestAssured suite covering the ShopSphere backend API: auth, product
search/filter/sort, cart, checkout/orders, and role-based access control on the admin routes.

## Structure

```
src/test/java/com/shopsphere/automation/
  base/        BaseTest — logs in once per test class as both the seeded customer and
               admin, exposing ready-to-use bearer tokens
  specs/       RequestSpecs — base()/authenticated(token) request specs, expectStatus() response spec
  endpoints/   Endpoints — centralized API path constants
  models/      POJOs (Lombok @Data) for requests/responses, mirroring the backend's shapes
  utils/       ConfigReader (config.properties + -D overrides), TestDataGenerator (unique emails/names)
  tests/       AuthTests, ProductTests, CartTests, OrderTests, AdminAccessTests
src/test/resources/config.properties   base URL + seeded credentials
testng.xml                             suite definition (parallel by class)
```

## Setup

Requires Java 17+ and Maven. Edit `src/test/resources/config.properties` if your backend
isn't on `http://localhost:4000/api`, or override at runtime:

```bash
mvn test -Dbase.url=http://localhost:4000/api
```

## Run

```bash
mvn test                                  # full suite, per testng.xml
mvn test -Dtest=AuthTests                 # a single class
mvn test -Dtest=CartTests#addToCartReturnsUpdatedTotals   # a single method
```

## Design notes

- `BaseTest` authenticates once per class (`@BeforeClass`) as both the seeded customer and
  admin, rather than every test re-logging in — keeps the suite fast and keeps auth setup in
  one place.
- `AdminAccessTests` is the main role-based-access surface: every admin-only action is checked
  against a customer token (expect 403), an admin token (expect success), and no token at all
  (expect 401) — the three cases that matter for auth middleware coverage.
- Tests that mutate shared state (cart, orders) reset the cart in `@BeforeMethod`/`@AfterMethod`
  so runs don't depend on execution order.
- `TestDataGenerator.uniqueEmail()` keeps signup tests collision-free when the suite runs with
  `parallel="classes"` in `testng.xml`.
