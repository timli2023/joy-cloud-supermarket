# 喜乐点云上超市 | JOY CLOUD SUPERMARKET

A Next.js customer-facing grocery storefront prototype for Jordan, with JOD pricing, delivery and store pickup choices, product categories, search, and a cart.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current prototype scope

- Customer storefront and responsive mobile layout
- Sample grocery catalog and JOD display
- Search, category filtering, cart quantity controls
- Delivery / pickup selection and checkout form UI

## Before accepting real orders

This is the first-stage storefront prototype. Checkout currently displays a notice and does not save or transmit orders. Next implementation stage should connect Supabase, persist products/orders/order_items, add admin authentication and inventory/order management, and configure delivery fees and store pickup details. Keep Supabase service-role keys and admin secrets in Vercel environment variables only; never commit secrets to GitHub.
