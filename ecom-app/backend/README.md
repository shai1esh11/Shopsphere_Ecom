# ShopSphere API

Node.js/Express + PostgreSQL (Prisma) backend for the ShopSphere demo e-commerce app.

## Setup

```bash
cp .env.example .env      # edit DATABASE_URL etc.
npm install
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev                # http://localhost:4000
```

## Seeded accounts

| Role     | Email                   | Password      |
|----------|-------------------------|---------------|
| Admin    | admin@shopsphere.test   | Password123!  |
| Customer | customer@shopsphere.test| Password123!  |

## API overview

- `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/refresh`, `GET /api/auth/me`
- `GET /api/products` (`q`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `pageSize`), `GET /api/products/:slug`, `GET /api/products/categories`, `POST /api/products/:slug/reviews`
- `GET/POST/PATCH/DELETE /api/cart`
- `GET/POST /api/wishlist`, `DELETE /api/wishlist/:itemId`
- `GET/POST /api/addresses`
- `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`
- Admin (role `ADMIN` required): `GET/POST/PATCH/DELETE /api/admin/products`, `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status`
- Test-support (non-production only): `GET /api/test/health`, `POST /api/test/reset` (reseeds DB), `POST /api/test/purge-carts-orders`

All authenticated routes expect `Authorization: Bearer <accessToken>`.
