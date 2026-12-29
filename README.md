# Retailo Web

One store's counter, stock, purchases, khata and cash book. Made from Restora: the same sign-in, roles, shared counters, customers, khata, offline work and printing. What was a dish is now a product with stock, and an order is now a bill.

This is the app people use, on phone and computer: React, installable, works without internet.

The other parts are in their own repositories, like Restora:

- [retailo-backend](https://github.com/ubaidbadar/retailo-backend) — the server: Bun, Hono, MongoDB
- [retailo-pc](https://github.com/ubaidbadar/retailo-pc) — the Windows app, with its own copy of this UI inside

## Try it on your computer

You need Node 24, and the backend running (see retailo-backend).

```bash
corepack enable && yarn install && cp .env.example .env && yarn dev   # http://localhost:3000
```

In `.env`, `VITE_API_URL` is the server's address: `http://localhost:5001` in development, and the backend's public address in the built app.

## Developers

```bash
yarn verify   # types, lint, tests and build
```

- The code keeps Restora's names: `Order` is a bill, `MenuItem` a product, `restaurant` the store. Only what people read was changed.
- `shared/` is the same here and in retailo-backend. Change both, and the copy in retailo-pc/web.
- Without internet the app keeps selling and sends the bills later, at the prices the customer was told. Returns, cancelling, purchases and payments need the internet.
