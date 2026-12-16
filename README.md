# Directory

A daily launch board for Mac apps, SaaS tools and desktop software. Makers submit a product and either book a free launch day (30+ days out, limited slots per day) or pay through Dodo Payments to launch the day it is approved. An admin reviews every submission. Approved products go live automatically at 00:00 UTC on their launch day, with no cron job: a product is live when it is approved and its launch date has arrived.

Stack: Next.js 16, Prisma 7 + PostgreSQL, Cloudinary (images), Dodo Payments, Resend (email, optional).

## Setup

```bash
cp .env.example .env        # fill in every value
npm install
npm run db:push             # create tables
npm run db:seed             # categories + the admin from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev
```

## Services

- **Cloudinary**: put the cloud name, API key and API secret in `.env`. Browsers upload directly to Cloudinary using a server-signed request; the server only accepts image URLs from your own cloud.
- **Dodo Payments**:
  1. Create a one-time product for the instant launch and put its `pdt_...` id in `DODO_INSTANT_LAUNCH_PRODUCT_ID`. Set `NEXT_PUBLIC_INSTANT_PRICE_LABEL` to match its price.
  2. Create a webhook pointing at `https://your-domain.com/api/webhooks/dodo` for `payment.succeeded`, `payment.failed`, `payment.cancelled` and `refund.succeeded`, and put its secret in `DODO_PAYMENTS_WEBHOOK_KEY`.
  3. Use `DODO_PAYMENTS_ENVIRONMENT=test_mode` until you go live.
- **Resend**: optional. Without `RESEND_API_KEY`, emails are logged and skipped.
- **Refunds**: a full refund in Dodo moves an unlaunched product back to "awaiting payment". The admin Payments tab flags a second payment for the same launch as "duplicate, refund".

## Checks

```bash
npm test          # unit tests for launch rules, validation, Cloudinary signing
npm run typecheck
npm run lint
npm run build
```

## Resetting the database

`npm run db:reset` drops every table and recreates them empty, then seeds. It deletes all data; take a backup first (`pg_dump`).

## Deploying with pm2

```bash
npm ci && npm run build && pm2 start ecosystem.config.js   # serves on port 3006
```

The rate limiter is in-memory, which is correct for the single pm2 instance configured. Put the app behind a reverse proxy that sets `X-Real-IP` (nginx: `proxy_set_header X-Real-IP $remote_addr;`). Set `TRUST_CLOUDFLARE=1` only if the origin is reachable through Cloudflare alone.
