# ShopSphere — E-commerce app built for test automation practice

An Amazon-style storefront with a real Node/Express + PostgreSQL API and a polished
React frontend, purpose-built as a target for UI automation (Playwright/TypeScript) and
API automation (RestAssured/Java) — full CRUD, auth, role-based access, cart/checkout
flows, and deterministic test-data reset, all under your control.

```
ecom-app/
├── backend/                Node/Express + Prisma + PostgreSQL REST API
├── frontend/                React (Vite) + Tailwind storefront
├── automation/
│   ├── playwright-ts/       UI automation — Page Object Model, TypeScript
│   └── restassured/         API automation — Java, TestNG, Page-Object-style specs
└── docker-compose.yml       Runs db + backend + frontend together
```

## Quick start

### Option A — Docker Compose (everything at once)

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api
- Postgres: localhost:5432 (`ecom_user` / `ecom_pass` / `ecom_db`)

The backend container runs migrations and seeds the database automatically on boot.

### Option B — run each piece locally

```bash
# 1. Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev            # http://localhost:4000

# 2. Frontend (separate terminal)
cd frontend
npm install
npm run dev            # http://localhost:5173

# 3a. Playwright automation (separate terminal)
cd automation/playwright-ts
cp .env.example .env
npm install
npx playwright install --with-deps
npm test

# 3b. RestAssured automation (separate terminal, requires Java 17 + Maven)
cd automation/restassured
mvn test
```

## Demo accounts

| Role     | Email                     | Password       |
|----------|---------------------------|----------------|
| Customer | `customer@shopsphere.test`| `Password123!` |
| Admin    | `admin@shopsphere.test`   | `Password123!` |

## Why it's built this way

- **Own backend, own data** — no anti-bot protection, CAPTCHAs, or ToS issues to fight;
  full control over seed data and edge cases (out of stock, empty cart, price boundaries).
- **`/api/test/reset` and `/api/test/purge-carts-orders`** — non-production-only endpoints
  both automation suites call to get the database into a known state before a run, instead
  of depending on execution order or manual cleanup.
- **`data-testid` everywhere** in the frontend — locators in Playwright don't break when
  copy, styling, or DOM structure changes.
- **Real role-based access** (`CUSTOMER` vs `ADMIN`) on the admin product/order endpoints —
  gives RestAssured meaningful 401/403/200 scenarios to assert on, not just happy paths.

See each subfolder's own README for details:
[`backend/README.md`](./backend/README.md) ·
[`frontend/README.md`](./frontend/README.md) ·
[`automation/playwright-ts/README.md`](./automation/playwright-ts/README.md) ·
[`automation/restassured/README.md`](./automation/restassured/README.md)
