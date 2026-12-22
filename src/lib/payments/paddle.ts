// ============================================================================
// WealthFlow AI — Paddle Billing server helpers (server-only)
//
// Paddle is our Merchant of Record: it charges the customer, handles global
// sales tax / VAT, and pays out to the seller. Everything here reads config
// from env vars ONLY — no keys, price ids or secrets are ever committed, and
// every function degrades gracefully when the vars are absent (the site still
// builds and serves, checkout simply falls back to the free-trial sign-up).
//
// Env vars:
//   PADDLE_API_KEY        — server-side API key ("pdl_live_apikey_…")
//   PADDLE_PUBLIC_KEY     — Paddle.js client-side token (safe to expose; it can
//                           only start checkouts, never read your account)
//   PADDLE_WEBHOOK_SECRET — webhook signing secret ("pdl_ntfset_…")
//   PADDLE_ENV            — "sandbox" (default) or "production"
//   PADDLE_PRICE_<PLAN>_MONTHLY / _ANNUAL — price ids created in Paddle
// ============================================================================
import { PLANS, type BillingInterval, type PlanKey } from "./plans";

export type PaddleEnvironment = "sandbox" | "production";

export function paddleEnvironment(): PaddleEnvironment {
  return process.env.PADDLE_ENV === "production" ? "production" : "sandbox";
}

/** Paddle.js client-side token. Never the API key — that one stays server-side. */
export function paddleClientToken(): string | null {
  return (
    process.env.PADDLE_PUBLIC_KEY?.trim() ||
    process.env.PADDLE_CLIENT_TOKEN?.trim() ||
    null
  );
}

export function paddleApiKey(): string | null {
  return process.env.PADDLE_API_KEY?.trim() || null;
}

export function paddleWebhookSecret(): string | null {
  return process.env.PADDLE_WEBHOOK_SECRET?.trim() || null;
}

/** Price id for a plan + interval, or null when that env var is not set. */
export function paddlePriceId(
  plan: PlanKey,
  interval: BillingInterval = "monthly"
): string | null {
  const def = PLANS.find((p) => p.key === plan);
  if (!def) return null;
  const envName = interval === "annual" ? def.envAnnual : def.envMonthly;
  if (!envName) return null;
  return process.env[envName]?.trim() || null;
}

/** Every price id we know about, for matching webhook payloads back to a plan. */
export function priceIdMap(): Record<string, PlanKey> {
  const out: Record<string, PlanKey> = {};
  for (const p of PLANS) {
    for (const envName of [p.envMonthly, p.envAnnual]) {
      if (!envName) continue;
      const id = process.env[envName]?.trim();
      if (id) out[id] = p.key;
    }
  }
  return out;
}

export function planForPriceId(priceId: string | null | undefined): PlanKey | null {
  if (!priceId) return null;
  return priceIdMap()[priceId] ?? null;
}

export function intervalForPriceId(
  priceId: string | null | undefined
): BillingInterval | null {
  if (!priceId) return null;
  for (const p of PLANS) {
    if (p.envAnnual && process.env[p.envAnnual]?.trim() === priceId) return "annual";
    if (p.envMonthly && process.env[p.envMonthly]?.trim() === priceId) return "monthly";
  }
  return null;
}

// ---------------------------------------------------------------------------
// Paddle API (server-to-server), used for the customer portal session
// ---------------------------------------------------------------------------
export async function paddleApi<T = any>(
  path: string,
  init: { method?: string; body?: unknown } = {}
): Promise<{ ok: boolean; status: number; data?: T; error?: string }> {
  const key = paddleApiKey();
  if (!key) return { ok: false, status: 0, error: "PADDLE_API_KEY is not configured" };

  const base =
    paddleEnvironment() === "production"
      ? "https://api.paddle.com"
      : "https://sandbox-api.paddle.com";

  try {
    const res = await fetch(`${base}${path}`, {
      method: init.method ?? "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
    const json: any = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: json?.error?.detail ?? json?.error?.code ?? `Paddle API ${res.status}`,
      };
    }
    return { ok: true, status: res.status, data: (json?.data ?? json) as T };
  } catch (e: any) {
    return { ok: false, status: 0, error: e?.message ?? "Paddle API request failed" };
  }
}
