# DASHORA

**Freshness Meets Speed.** Dashora is a responsive quick-commerce storefront concept for fresh groceries and everyday essentials, designed around a 10-minute delivery promise.

## Application overview

This is a full-stack local demo: a React storefront backed by a Node.js REST API and a file-based catalogue, inventory, and order store. It does not process payments or schedule deliveries.

The authentication feature is on the `userauth` branch.

## Technology

- React and JavaScript
- Vite
- React Router
- Custom CSS
- Framer Motion
- Lucide React
- Browser `localStorage` for cart persistence

## Features

- Responsive home page with original Dashora branding and product photography
- Eight selectable product categories and instant product/category search
- 24 Indian grocery and essentials products with INR pricing
- Cart drawer with quantity controls, remove actions, delivery fee, and subtotal
- Cart contents preserved across refreshes
- Validated demo checkout and order confirmation with a generated demo order ID
- Clear messaging that orders, payments, and delivery are simulated
- Local demo account registration, email/password sign-in, and sign-out
- Editable profile name, phone, delivery address, and avatar colour
- REST APIs for product catalogue, inventory, and demo orders
- Admin dashboard for catalogue edits, stock adjustments, and order status management
- Server-priced checkout with inventory checks and stock reservation/restoration on order cancellation

## Project structure

```text
src/
  components/       Shared header, footer, product, category, and cart UI
  context/          Cart, live catalogue, and local demo-auth state
  api/              Frontend REST API client
  data/             Product and category mock data
  hooks/             Cart and auth context hooks
  pages/            Storefront, auth, profile, admin, checkout, and confirmation
  utils/            Currency formatting
  App.jsx           App routes and shared storefront layout
  index.css         Design system, component styles, responsive layouts
  main.jsx          React entry point
backend/
  server.js         Node.js REST API and JSON-file persistence
  tests/            API integration tests
```

## Run locally

Use Node.js 20.19+ or 22.12+.

Install dependencies once with `npm install`. Start the API and Vite frontend in separate terminals:

```bash
npm run dev:api
```

```bash
npm run dev
```

Open `http://127.0.0.1:4173`. Vite proxies `/api` requests to the local API at `http://127.0.0.1:4174`. The admin dashboard is at `/admin` (also linked from the account menu).
If PowerShell reports that `npm.ps1` is blocked by the execution policy, use `npm.cmd` in place of `npm`.

The API seeds its first product catalogue from `src/data/products.js` and persists local changes to the ignored file `backend/data/store.json`.

Build, lint, and test the API:

```bash
npm run build
npm run lint
npm run test:api
```

## Current MVP limitations

- Product, inventory, and order data are local demo content stored in a JSON file.
- Product photography and web fonts load from Unsplash and Google Fonts.
- Demo accounts and sessions are stored in this browser. Passwords are PBKDF2-hashed, but all client-side storage can be inspected or changed by the browser user; this is not production authentication.
- There is no email verification, password reset, server-side session, account recovery, or cross-device account sync. Do not use a real password.
- Checkout validates details but never contacts a delivery service or payment provider.
- The admin dashboard and APIs have no production authorization or role checks. Do not expose them publicly or use them for real orders.

## Future roadmap

Keep future feature work on separate branches: production authentication and database migration, order tracking, payment integration, recommendations, and delivery-partner workflows. The backend API and demo admin dashboard are implemented on the `backend` branch.

Suggested branch names:

```text
feature/user-authentication
feature/database-migration
feature/order-tracking
feature/payment-integration
feature/recommendation-system
feature/delivery-management
```
