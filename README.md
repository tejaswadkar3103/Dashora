# DASHORA

**Freshness Meets Speed.** Dashora is a responsive quick-commerce storefront concept for fresh groceries and everyday essentials, designed around a 10-minute delivery promise.

## Application overview

This version is a frontend-only MVP for local demos. It uses a curated mock catalogue and browser storage; it does not connect to a backend, process payments, or schedule deliveries.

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

## Project structure

```text
src/
  components/       Shared header, footer, product, category, and cart UI
  context/          Cart and local demo-auth state
  data/             Product and category mock data
  hooks/             Cart and auth context hooks
  pages/            Storefront, auth, profile, checkout, and confirmation
  utils/            Currency formatting
  App.jsx           App routes and shared storefront layout
  index.css         Design system, component styles, responsive layouts
  main.jsx          React entry point
```

## Run locally

Use Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://127.0.0.1:4173`).
If PowerShell reports that `npm.ps1` is blocked by the execution policy, use `npm.cmd` in place of `npm`.

Build and lint the production app:

```bash
npm run build
npm run lint
```

## Current MVP limitations

- Product, location, and order data are local demo content.
- Product photography and web fonts load from Unsplash and Google Fonts.
- Demo accounts and sessions are stored in this browser. Passwords are PBKDF2-hashed, but all client-side storage can be inspected or changed by the browser user; this is not production authentication.
- There is no email verification, password reset, server-side session, account recovery, or cross-device account sync. Do not use a real password.
- Inventory, fulfillment, and order history are not implemented.
- Checkout validates details but never contacts a delivery service or payment provider.

## Future roadmap

Keep future feature work on separate branches: production authentication and backend APIs/database, admin and inventory management, order tracking, payment integration, recommendations, and delivery-partner workflows.

Suggested branch names:

```text
feature/user-authentication
feature/backend-api
feature/admin-dashboard
feature/order-tracking
feature/payment-integration
feature/recommendation-system
feature/delivery-management
```
