// ============================================================================
// WealthFlow AI — plan catalog (shared by client and server)
//
// Single source of truth for the plan names, prices and the ENV VAR NAMES that
// hold each Paddle price id. No price id is ever hardcoded here: the ids are
// created in Paddle and injected as env vars (see ENV_* below). If an env var
// is missing the checkout button degrades to the free-trial sign-up link.
// ============================================================================

export type PlanKey = "starter" | "growth" | "pro" | "enterprise";
export type BillingInterval = "monthly" | "annual";

export interface PlanDef {
  key: PlanKey;
  name: string;
  tagline: string;
  /** USD per month; null = custom / "talk to us". */
  monthly: number | null;
  features: string[];
  cta: string;
  popular: boolean;
  /** Env var holding the Paddle price id for monthly billing (null = no checkout). */
  envMonthly: string | null;
  /** Env var holding the Paddle price id for annual billing (null = not offered yet). */
  envAnnual: string | null;
}

/** 14-day free trial on every self-serve plan, no card required. */
export const TRIAL_DAYS = 14;

export const PLANS: PlanDef[] = [
  {
    key: "starter",
    name: "Starter",
    tagline: "For solo advisors getting started.",
    monthly: 99,
    features: [
      "500 prospects / month",
      "1 user",
      "AI prospect research & scoring",
      "Email draft generation",
      "CRM pipeline & booking",
    ],
    cta: "Start free trial",
    popular: false,
    envMonthly: "PADDLE_PRICE_STARTER_MONTHLY",
    envAnnual: "PADDLE_PRICE_STARTER_ANNUAL",
  },
  {
    key: "growth",
    name: "Growth",
    tagline: "For growing advisory teams.",
    monthly: 249,
    features: [
      "2,500 prospects / month",
      "5 users",
      "Everything in Starter",
      "Follow-up automation",
      "Reply classification",
      "Analytics dashboard",
    ],
    cta: "Start free trial",
    popular: true,
    envMonthly: "PADDLE_PRICE_GROWTH_MONTHLY",
    envAnnual: "PADDLE_PRICE_GROWTH_ANNUAL",
  },
  {
    key: "pro",
    name: "Pro",
    tagline: "For established firms scaling outreach.",
    monthly: 499,
    features: [
      "10,000 prospects / month",
      "20 users",
      "Everything in Growth",
      "Custom campaigns & funnels",
      "Priority support",
      "Advanced analytics",
    ],
    cta: "Start free trial",
    popular: false,
    envMonthly: "PADDLE_PRICE_PRO_MONTHLY",
    envAnnual: "PADDLE_PRICE_PRO_ANNUAL",
  },
  {
    key: "enterprise",
    name: "Enterprise",
    tagline: "For multi-office firms and family offices.",
    monthly: null,
    features: [
      "Custom prospect volumes",
      "Unlimited users",
      "SSO / SAML",
      "Custom integrations",
      "Dedicated support",
      "Custom workflows",
    ],
    cta: "Contact sales",
    popular: false,
    envMonthly: null,
    envAnnual: null,
  },
];

export const SELF_SERVE_PLANS = PLANS.filter((p) => p.envMonthly !== null);

export function planByKey(key: string): PlanDef | null {
  return PLANS.find((p) => p.key === key) ?? null;
}

export function planLabel(key: string): string {
  return planByKey(key)?.name ?? "Starter";
}
