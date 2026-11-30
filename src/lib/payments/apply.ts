// ============================================================================
// WealthFlow AI — applying Paddle webhook events to our subscriptions table
//
// Separated from the route handler so the state transition is testable on its
// own. Every write is scoped to one organization: the org is resolved from the
// customData.orgId we set at checkout, falling back to the Paddle customer /
// subscription id already on file. An event that cannot be matched to an org is
// acknowledged and logged, never guessed at.
// ============================================================================
import {
  intervalForPriceId,
  planForPriceId,
} from "~/lib/payments/paddle";
import type { BillingInterval, PlanKey } from "~/lib/payments/plans";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type SubStatus = "trialing" | "active" | "past_due" | "canceled" | "incomplete";

/** Paddle subscription status -> the statuses our table allows. */
function mapStatus(raw: unknown): SubStatus {
  switch (String(raw ?? "")) {
    case "active":
      return "active";
    case "trialing":
      return "trialing";
    case "past_due":
      return "past_due";
    case "canceled":
    case "paused":
      return "canceled";
    case "incomplete":
    case "incomplete_expired":
      return "incomplete";
    default:
      return "incomplete";
  }
}

async function resolveOrgId(
  db: any,
  data: any
): Promise<{ orgId: string | null; customerId: string | null; subscriptionId: string | null }> {
  const customerId: string | null = data?.customer_id ?? null;
  const subscriptionId: string | null = data?.subscription_id ?? data?.id ?? null;

  const custom =
    data?.custom_data?.orgId ??
    data?.custom_data?.org_id ??
    data?.custom_data?.organizationId ??
    null;

  if (typeof custom === "string" && UUID_RE.test(custom)) {
    const exists = await db`
      SELECT id FROM organizations WHERE id = ${custom} LIMIT 1
    `;
    if (exists.length > 0) return { orgId: custom, customerId, subscriptionId };
  }

  if (customerId) {
    const byCustomer = await db`
      SELECT organization_id FROM subscriptions
      WHERE paddle_customer_id = ${customerId} LIMIT 1
    `;
    if (byCustomer[0]?.organization_id) {
      return { orgId: byCustomer[0].organization_id, customerId, subscriptionId };
    }
  }

  if (subscriptionId) {
    const bySub = await db`
      SELECT organization_id FROM subscriptions
      WHERE paddle_subscription_id = ${subscriptionId} LIMIT 1
    `;
    if (bySub[0]?.organization_id) {
      return { orgId: bySub[0].organization_id, customerId, subscriptionId };
    }
  }

  return { orgId: null, customerId, subscriptionId };
}

export async function applyEvent(
  db: any,
  eventType: string,
  data: any
): Promise<{ orgId: string | null; applied: string }> {
  const { orgId, customerId, subscriptionId } = await resolveOrgId(db, data);
  if (!orgId) {
    // Nothing to attach this to (e.g. a checkout that never carried an orgId).
    // Acknowledge so Paddle stops retrying; the event stays in the log.
    return { orgId: null, applied: "unmatched" };
  }

  if (eventType === "transaction.completed") {
    const periodEnd = data?.billing_period?.ends_at ?? null;
    await db`
      UPDATE subscriptions
      SET status = 'active',
          paddle_customer_id = COALESCE(${customerId}, paddle_customer_id),
          paddle_subscription_id = COALESCE(${subscriptionId}, paddle_subscription_id),
          current_period_end = COALESCE(${periodEnd}::timestamptz, current_period_end),
          last_event_at = now(),
          updated_at = now()
      WHERE organization_id = ${orgId}
    `;
    return { orgId, applied: eventType };
  }

  // subscription.* events: `data` is the subscription object itself.
  const priceId: string | null = data?.items?.[0]?.price?.id ?? null;
  const plan: PlanKey | null = planForPriceId(priceId);
  const interval: BillingInterval | null = intervalForPriceId(priceId);
  const status = mapStatus(data?.status);
  const periodEnd =
    data?.current_billing_period?.ends_at ?? data?.next_billed_at ?? null;
  const trialEnds = status === "trialing" ? (data?.next_billed_at ?? periodEnd) : null;
  const cancelAtPeriodEnd = data?.scheduled_change?.action === "cancel";

  await db`
    INSERT INTO subscriptions (
      organization_id, plan, status, paddle_customer_id, paddle_subscription_id,
      paddle_price_id, billing_interval, current_period_end, trial_ends_at,
      cancel_at_period_end, last_event_at, updated_at
    )
    VALUES (
      ${orgId}, ${plan ?? "starter"}, ${status}, ${customerId}, ${subscriptionId},
      ${priceId}, ${interval}, ${periodEnd}::timestamptz, ${trialEnds}::timestamptz,
      ${cancelAtPeriodEnd}, now(), now()
    )
    ON CONFLICT (organization_id) DO UPDATE SET
      plan                   = COALESCE(${plan}::text, subscriptions.plan),
      status                 = ${status}::text,
      paddle_customer_id     = COALESCE(${customerId}::text, subscriptions.paddle_customer_id),
      paddle_subscription_id = COALESCE(${subscriptionId}::text, subscriptions.paddle_subscription_id),
      paddle_price_id        = COALESCE(${priceId}::text, subscriptions.paddle_price_id),
      billing_interval       = COALESCE(${interval}::text, subscriptions.billing_interval),
      current_period_end     = COALESCE(${periodEnd}::timestamptz, subscriptions.current_period_end),
      trial_ends_at          = COALESCE(subscriptions.trial_ends_at, ${trialEnds}::timestamptz),
      cancel_at_period_end   = ${cancelAtPeriodEnd},
      last_event_at          = now(),
      updated_at             = now()
  `;

  return { orgId, applied: eventType };
}
