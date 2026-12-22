# WealthFlow AI

**AI-powered client acquisition and lead management for financial advisory firms.**

WealthFlow AI helps RIAs, wealth managers, financial planners and family offices find qualified
prospects, research and score them, draft personalised outreach, and book consultations — while every
financial decision stays in human hands.

> **What this is not.** WealthFlow AI is not a financial advisor, broker or portfolio manager. It does
> not recommend securities, promise returns, execute trades or infer sensitive financial data. Every
> financial message it drafts is educational/informational, carries a disclaimer, and must be reviewed
> and approved by a firm-authorised human before it is sent.

---

## Features

| Area | What it does | Status |
|---|---|---|
| Marketing site | Landing page, pricing section, 12 sections, demo CTAs | Shipped |
| Authentication | Sign-up / sign-in (email + Google), session, org provisioning via Clerk | Shipped |
| Onboarding | Ideal Client Profile wizard — 10 fields that define the firm's target client | Shipped |
| CRM | Prospect database with Kanban pipeline and table view, prospect detail drawer, dashboard KPIs | Shipped |
| Demo mode | Public `/demo` showing the product filled with a fictional firm (Northstar Wealth Partners), clearly labelled, read-only, no database access | Shipped |
| Payments | Paddle checkout, signed webhook → `subscriptions`, billing page, legal pages | On `stage7-payments` (PR #5) |
| AI research & scoring | Prospect research, 0–100 lead score with explained reasons | Demo fixtures only — not yet live |
| Outreach workflow | AI-drafted message → human approval → send, reply classification | Not built |
| Analytics & booking | Consultation booking, funnel analytics | Not built |

The demo is the honest picture of the product: it shows the intended workflow with **fictional data**,
and features marked "demo fixtures only" are not yet backed by a real engine.

---

## Stack

- **[TanStack Start](https://tanstack.com/start)** (React 19 + Vite 7) — full-stack app, SSR and server
  functions in one process, no separate API server
- **TypeScript** end to end
- **Tailwind CSS v4**
- **PostgreSQL** (Neon serverless driver) with hand-written SQL migrations
- **Clerk** for authentication, mapped onto the app's own `users` / `organizations` tables
- **Paddle** (Merchant of Record) for subscriptions — chosen because it pays out to India-based sellers
  and handles US/UK sales tax and VAT
- **Bun** as the package manager and runner

---

## Getting started

```bash
bun install
cp .env.example .env.local     # then fill in the values below
bun run db:migrate             # apply src/db/migrations.sql to DATABASE_URL
bun run dev                    # http://localhost:3000
```

Production-style build and serve:

```bash
bun run build
bun run start                  # serves the built app on port 3000
```

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | Postgres connection string (Neon). Server-side only. |
| `VITE_CLERK_PUBLISHABLE_KEY` | yes | Clerk publishable key — safe in the browser. |
| `CLERK_SECRET_KEY` | yes | Clerk secret key. **Server-side only.** |
| `PADDLE_API_KEY` | for billing | Paddle server API key. **Server-side only.** |
| `PADDLE_PUBLIC_KEY` / `PADDLE_CLIENT_TOKEN` | for billing | Paddle.js client token, used to open checkout in the browser. |
| `PADDLE_WEBHOOK_SECRET` | for billing | Verifies the signature on `/api/webhooks/paddle`. **Server-side only.** |
| `PADDLE_ENV` | no | `sandbox` (default) or `production`. |

Never commit real values. Secrets live in the deployment environment (or `.env.local`, which is
git-ignored). If a Paddle price id is missing, plan buttons fall back to the free-trial sign-up instead
of charging.

---

## Routes

| Path | Description |
|---|---|
| `/` | Marketing landing page with pricing |
| `/demo` | Public, read-only product demo — fictional firm, static fixtures, no DB |
| `/sign-up`, `/sign-in` | Clerk authentication |
| `/app` | Authenticated shell — dashboard, pipeline, prospects, settings |
| `/app/onboarding` | Ideal Client Profile wizard |
| `/app/pipeline`, `/app/prospects` | CRM Kanban and table views |
| `/app/settings/icp` | Edit the firm's ICP |
| `/api/webhooks/paddle` | Paddle webhook (signature-verified, idempotent) |

## Project layout

```
src/
  routes/            # file-based routes; app/ is the authenticated shell
  components/        # ui, crm, demo, onboarding, payments, legal
  lib/               # auth, icp, leads, demo, payments — server logic per domain
  db/                # migrations.sql + migrate.ts
  styles/            # Tailwind entrypoint
```

## Data model and tenancy

All business records are scoped by `organization_id`, and every server call resolves the caller's
organisation from the session — a user can only ever read their own org's rows. The schema covers
organisations, users, team members, ICPs, prospects, lead scores, campaigns and steps, emails and
replies, appointments, clients, notes, tasks, subscriptions, usage and audit logs.

Demo mode is deliberately separate: `/demo` reads static fixtures and never touches the database.

## Development notes

- Work on a feature branch, open a pull request; `main` is the deployable branch.
- `src/db/migrations.sql` is applied with `bun run db:migrate` and is safe to re-run (all statements
  are `IF NOT EXISTS`).
- Keep every financial message inside the compliance rules above — no advice, no return promises, no
  inferred net worth, always an unsubscribe route.

## License

Proprietary. All rights reserved.
