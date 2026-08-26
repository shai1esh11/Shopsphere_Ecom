# ShopSphere Frontend

React (Vite) + Tailwind CSS storefront, styled as a polished Amazon-like e-commerce UI.
Every interactive element carries a `data-testid` so it's stable to automate against.

## Setup

```bash
npm install
npm run dev     # http://localhost:5173, proxies /api to http://localhost:4000
```

Requires the backend running on port 4000 (see `../backend/README.md`).

## Pages

Home, Search/Filter/Sort results, Product Detail (gallery, reviews), Cart, Checkout
(address → payment → review), Order Confirmation, Order History, Wishlist, Login/Signup,
Account, and an Admin area (Products CRUD, Order status management).

## Design tokens

- Colors: `ink` (deep indigo navy), `paper` (warm off-white), `ember` (burnt-orange accent/CTA),
  `teal` (success/secondary), `gold` (ratings) — see `tailwind.config.js`.
- Type: Fraunces (display/headings), Inter (body/UI), JetBrains Mono (prices, order numbers, SKUs).
