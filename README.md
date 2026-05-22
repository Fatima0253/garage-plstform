# Garage Platform

University project — a web platform that lets customers in Bahrain book car-garage services online (services, home pickup/drop-off, rental cars while serviced) and lets garage owners manage bookings, hours, pricing, and service menus.

## Stack

| Layer    | Tech                                                    |
| -------- | ------------------------------------------------------- |
| Backend  | Hono on Cloudflare Workers                              |
| Database | Cloudflare D1 (SQLite) via Prisma (`@prisma/adapter-d1`) |
| Auth     | Better Auth (email + password)                          |
| Frontend | React + Vite + TypeScript + Fluent UI                   |
| Deploy   | Cloudflare Workers (API) + D1 (DB) + Pages (web)        |

## Layout

```
garage-platform/
├── server/   # Hono API on Workers, Better Auth, Prisma + D1
└── client/   # React + Fluent UI on Pages
```

## First-time setup

### 1. Install

```bash
cd server  && npm install
cd ../client && npm install
```

### 2. Create the D1 database

```bash
cd server
npx wrangler login                              # one time
npx wrangler d1 create garage-platform-db       # copy the database_id it prints
```

Paste the returned `database_id` into `server/wrangler.toml` where it says `REPLACE_AFTER_CREATING_D1`.

### 3. Generate the Prisma client and run migrations

```bash
# Generate Prisma client
npx prisma generate

# Create the first migration from prisma/schema.prisma
npx prisma migrate diff \
  --from-empty \
  --to-schema-datamodel prisma/schema.prisma \
  --script > prisma/migrations/0001_init.sql

# Apply to local D1 (used by `wrangler dev`)
npm run db:migrate:dev
```

### 4. Set the Better Auth secret

```bash
cp .dev.vars.example .dev.vars
# edit BETTER_AUTH_SECRET (use: openssl rand -base64 32)
```

For production: `npx wrangler secret put BETTER_AUTH_SECRET`.

## Running locally

Two terminals:

```bash
# terminal 1 — API on http://localhost:8787
cd server
npm run dev

# terminal 2 — web on http://localhost:5173
cd client
npm run dev
```

Vite proxies `/api/*` from the web app to the Worker, so cookies work without cross-origin headaches in dev.

## Deploying to Cloudflare

```bash
# Apply migrations to remote D1
cd server && npm run db:migrate:prod

# Deploy the Worker
npm run deploy

# Deploy the web app to Pages
cd ../client && npm run deploy
```

After the first Pages deploy, set the production API URL:

```
VITE_API_URL=https://garage-platform-api.<your-account>.workers.dev
```

…in the Pages project's environment variables, and add the Pages domain to `WEB_ORIGIN` + `BETTER_AUTH_URL` in `wrangler.toml`.

## What's in the schema today

Better Auth tables (`User`, `Session`, `Account`, `Verification`) plus domain tables:

- `Garage` (owner, location, rating, pickup/rental flags)
- `Service` + `GarageService` (which services a garage offers, with price + duration)
- `WorkingHour` (per-day open/close)
- `Car` (customer's vehicle)
- `Booking` (customer + garage + service + car + time + status)
- `Review` (1-5 stars, optional comment, one per booking)

Roles live on `User.role`: `CUSTOMER`, `GARAGE_OWNER`, `ADMIN`.

## Next steps

1. Garage onboarding flow (owner signs up → registers garage → adds services + hours).
2. Booking flow (pick service → filter garages → pick slot → confirm).
3. Garage owner dashboard.
4. Payments (Stripe or local payment gateway — TBD).
5. Notifications (email first; SMS later if needed).
