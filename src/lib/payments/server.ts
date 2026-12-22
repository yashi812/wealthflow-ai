// ============================================================================
// WealthFlow AI — billing server functions
//
// * getCheckoutConfig — what the client needs to open Paddle.js checkout
//   (client token, environment, per-plan price ids) plus who is signed in.
// * getBillingState   — the current org's subscription row for /app/settings/billing
// * createPortalSession — opens the Paddle customer portal ("Manage billing")
//
// Everything is org-scoped: a subscription row belongs to exactly one
// organization and is never read or written across org boundaries.
// ============================================================================
import { createServerFn } from "@tanstack/react-start";
import { sql } from "~/db";
import { currentAccount } from "~/lib/auth/account";
import { PLANS, TRIAL_DAYS, type BillingInterval, type PlanKey } from "./plans";
import {
  paddleApi,
  paddleClientToken,
  paddleEnvironment,
  paddlePriceId,
  paddleWebhookSecret,
} from "./paddle";

export interface CheckoutConfig {
  signedIn: boolean;
  email: string | null;
  orgId: string | null;
  /** Paddle.js client token — null when payments are not configured yet. */
  clientToken: string | null;
  environment: "sandbox" | "production";
  /** plan key -> monthly price id (null = that plan has no checkout yet). */
  prices: Record<string, string | null>;
}

export const getCheckoutConfig = createServerFn({ method: "GET" })
  .validator((d: unknown) => d)
  .handler(async (): Promise<CheckoutConfig> => {
    const account = await currentAccount().catch(() => null);
    const prices: Record<string, string | null> = {};
    for (const p of PLANS) {
      prices[p.key] = p.envMonthly ? paddlePriceId(p.key as PlanKey, "monthly") : null;
    }
    return {
      signedIn: Boolean(account),
      email: account?.email ?? null,
      orgId: account?.organizationId ?? null,
      clientToken: paddleClientToken(),
      environment: paddleEnvironment(),
      prices,
    };
  });

export interface BillingState {
  signedIn: boolean;
  orgName: string | null;
  plan: PlanKey;
  status: "trialing" | "active" | "past_due" | "canceled" | "incomplete";
  interval: BillingInterval | null;
  currentPeriodEnd: string | null;
  trialEndsAt: string | null;
  trialDaysLeft: number | null;
  cancelAtPeriodEnd: boolean;
  hasPaddleCustomer: boolean;
  /** False until the Paddle env vars exist — the page then explains the state. */
  paymentsConfigured: boolean;
  /** True when the row came back at all (false = read-only / no subscription yet). */
  hasSubscription: boolean;
}

function toIso(v: unknown): string | null {
  if (!v) return null;
  try {
    return new Date(v as string).toISOString();
  } catch {
    return null;
  }
}

export const getBillingState = createServerFn({ method: "GET" })
  .validator((d: unknown) => d)
  .handler(async (): Promise<BillingState> => {
    const paymentsConfigured = Boolean(
      paddleClientToken() && (paddlePriceId("starter") || paddlePriceId("growth"))
    );
    const account = await currentAccount().catch(() => null);
    const base: BillingState = {
      signedIn: Boolean(account),
      orgName: null,
      plan: "starter",
      status: "trialing",
      interval: null,
      currentPeriodEnd: null,
      trialEndsAt: null,
      trialDaysLeft: null,
      cancelAtPeriodEnd: false,
      hasPaddleCustomer: false,
      paymentsConfigured,
      hasSubscription: false,
    };
    if (!account) return base;

    const db = sql();
    const rows = await db`
      SELECT s.plan, s.status, s.billing_interval, s.current_period_end,
             s.trial_ends_at, s.cancel_at_period_end, s.paddle_customer_id,
             o.name AS org_name
      FROM organizations o
      LEFT JOIN subscriptions s ON s.organization_id = o.id
      WHERE o.id = ${account.organizationId}
      LIMIT 1
    `.catch(() => [] as any[]);

    const row: any = rows[0];
    if (!row) return base;

    const trialEndsAt = toIso(row.trial_ends_at);
    const trialDaysLeft = trialEndsAt
      ? Math.max(
          0,
          Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / 86_400_000)
        )
      : null;

    return {
      ...base,
      orgName: row.org_name ?? null,
      plan: (row.plan as PlanKey) ?? "starter",
      status: row.status ?? "trialing",
      interval: (row.billing_interval as BillingInterval) ?? null,
      currentPeriodEnd: toIso(row.current_period_end),
      trialEndsAt,
      trialDaysLeft,
      cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
      hasPaddleCustomer: Boolean(row.paddle_customer_id),
      hasSubscription: Boolean(row.plan),
    };
  });

/**
 * Create a Paddle customer-portal session for the signed-in org.
 * Returns a URL the client opens in a new tab. Never throws on missing config —
 * the caller renders a plain explanation instead.
 */
export const createPortalSession = createServerFn({ method: "POST" })
  .validator((d: unknown) => d)
  .handler(async (): Promise<{ url?: string; error?: string }> => {
    const account = await currentAccount().catch(() => null);
    if (!account) return { error: "Not signed in." };

    const rows = await sql()`
      SELECT paddle_customer_id FROM subscriptions
      WHERE organization_id = ${account.organizationId}
      LIMIT 1
    `.catch(() => [] as any[]);
    const customerId: string | null = rows[0]?.paddle_customer_id ?? null;
    if (!customerId) {
      return { error: "No Paddle customer on file yet — start a plan first." };
    }

    const res = await paddleApi<{ urls?: { general?: { overview?: string } } }>(
      `/customers/${encodeURIComponent(customerId)}/portal-sessions`,
      { method: "POST", body: {} }
    );
    const url = res.data?.urls?.general?.overview;
    if (!res.ok || !url) {
      return { error: res.error ?? "Paddle did not return a portal link." };
    }
    return { url };
  });

/** True when the webhook endpoint can verify signatures (secret present). */
export function webhookConfigured(): boolean {
  return Boolean(paddleWebhookSecret());
}

export { TRIAL_DAYS };
