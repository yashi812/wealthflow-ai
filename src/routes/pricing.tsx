import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "~/components/Nav";
import { Footer } from "~/components/Footer";
import { Card } from "~/components/ui/Card";
import { ButtonLink } from "~/components/ui/Button";
import { Reveal } from "~/components/ui/Reveal";
import { PlanCheckoutButton } from "~/components/payments/PlanCheckoutButton";
import { PLANS, TRIAL_DAYS } from "~/lib/payments/plans";
import { IconCheckCircle, IconShield } from "~/components/ui/icons";
import { cn } from "~/lib/cn";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — WealthFlow AI client acquisition for advisory firms" },
      {
        name: "description",
        content:
          "Simple monthly plans for financial advisory firms: Starter $99/mo, Growth $249/mo, Pro $499/mo, Enterprise custom. 14-day free trial, no card required. Payments handled by Paddle.",
      },
    ],
  }),
  component: PricingPage,
});

const FAQ = [
  {
    q: "Is there a free trial?",
    a: `Yes — every self-serve plan starts with a ${TRIAL_DAYS}-day free trial. No credit card is required to start, and you can cancel any time before the trial ends.`,
  },
  {
    q: "How am I billed?",
    a: "Billing is monthly by subscription. Payments are processed by Paddle, our Merchant of Record, which also handles applicable sales tax and VAT and emails you a receipt for every charge.",
  },
  {
    q: "Can I cancel?",
    a: "Yes. Cancel any time from Settings → Billing. Your plan stays active until the end of the period you have already paid for, and it does not renew after that.",
  },
  {
    q: "Does WealthFlow AI give investment advice?",
    a: "No. WealthFlow AI is a marketing, lead-generation, CRM and workflow tool for advisory firms. It does not recommend securities, promise returns, or infer a prospect's net worth, assets or income, and it is not a financial advisor.",
  },
];

function PricingPage() {
  return (
    <div className="min-h-screen bg-white text-ink-900 dark:bg-ink-950 dark:text-ink-100">
      <Nav />

      <main className="pt-28 pb-20 sm:pt-32">
        {/* Hero */}
        <section className="mx-auto w-full max-w-3xl px-5 text-center sm:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-ink-50 px-3 py-1 text-xs font-semibold text-ink-600 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300">
            <IconShield size={13} className="text-brand-500" />
            {TRIAL_DAYS}-day free trial · no card required
          </span>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
            Pricing that scales with your firm
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink-500 dark:text-ink-400">
            Every plan includes AI prospect research and scoring, a CRM pipeline, and
            human-approved outreach. Pick a plan, start the trial, and upgrade when the
            pipeline is working.
          </p>
        </section>

        {/* Plans — monthly billing only for now */}
        <section className="mx-auto mt-14 w-full max-w-7xl px-5 sm:px-8">
          <div className="grid gap-5 lg:grid-cols-4">
            {PLANS.map((p, i) => (
              <Reveal key={p.key} delay={i * 60}>
                <Card
                  className={cn(
                    "relative flex h-full flex-col p-6",
                    p.popular && "border-brand-500 ring-1 ring-brand-500 shadow-glow"
                  )}
                >
                  {p.popular ? (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                      Most popular
                    </span>
                  ) : null}
                  <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-100">
                    {p.name}
                  </h2>
                  <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">{p.tagline}</p>
                  <div className="mt-5 flex items-end gap-1">
                    {p.monthly ? (
                      <span className="text-4xl font-semibold tracking-tight text-ink-900 dark:text-white">
                        ${p.monthly}
                      </span>
                    ) : (
                      <span className="text-4xl font-semibold tracking-tight text-ink-900 dark:text-white">
                        Custom
                      </span>
                    )}
                    {p.monthly ? (
                      <span className="mb-1 text-sm text-ink-400">/mo</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-ink-400">
                    {p.monthly ? "billed monthly · cancel any time" : "tailored to your firm"}
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5">
                    {p.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-start gap-2 text-sm text-ink-600 dark:text-ink-300"
                      >
                        <IconCheckCircle size={16} className="mt-0.5 shrink-0 text-success" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6">
                    {p.monthly ? (
                      <PlanCheckoutButton
                        plan={p.key}
                        label={p.cta}
                        variant={p.popular ? "primary" : "outline"}
                      />
                    ) : (
                      <ButtonLink
                        href="mailto:sales@wealthflow.ai?subject=WealthFlow%20AI%20Enterprise"
                        variant="secondary"
                        className="w-full"
                      >
                        {p.cta}
                      </ButtonLink>
                    )}
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>

          <Reveal className="mx-auto mt-8 max-w-3xl text-center">
            <p className="text-xs leading-relaxed text-ink-400 dark:text-ink-500">
              Prices in USD. Subscriptions renew automatically each month until cancelled.
              Annual billing is coming soon. Payments, sales tax and VAT are handled by
              Paddle, our Merchant of Record. See our{" "}
              <a href="/terms" className="underline hover:text-ink-600 dark:hover:text-ink-300">
                Terms
              </a>
              ,{" "}
              <a href="/privacy" className="underline hover:text-ink-600 dark:hover:text-ink-300">
                Privacy Policy
              </a>{" "}
              and{" "}
              <a
                href="/refund-policy"
                className="underline hover:text-ink-600 dark:hover:text-ink-300"
              >
                Refund Policy
              </a>
              .
            </p>
          </Reveal>
        </section>

        {/* What every plan includes */}
        <section className="mx-auto mt-20 w-full max-w-4xl px-5 sm:px-8">
          <h2 className="text-center text-2xl font-semibold tracking-tight">
            Included in every plan
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              "Ideal Client Profile (ICP) targeting",
              "CRM pipeline with Kanban and table views",
              "AI research summaries with explained 0–100 scores",
              "Human approval before any message is sent",
              "Unsubscribe and Do-Not-Contact handling",
              "Calendar booking and reply classification",
            ].map((f) => (
              <div
                key={f}
                className="flex items-start gap-2 rounded-xl border border-ink-200/70 bg-white p-4 text-sm text-ink-600 dark:border-ink-800 dark:bg-ink-900/50 dark:text-ink-300"
              >
                <IconCheckCircle size={16} className="mt-0.5 shrink-0 text-success" />
                {f}
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto mt-20 w-full max-w-3xl px-5 sm:px-8">
          <h2 className="text-center text-2xl font-semibold tracking-tight">
            Billing questions
          </h2>
          <div className="mt-6 divide-y divide-ink-200 rounded-2xl border border-ink-200 dark:divide-ink-800 dark:border-ink-800">
            {FAQ.map((item) => (
              <details key={item.q} className="group p-5">
                <summary className="cursor-pointer list-none text-sm font-semibold text-ink-900 marker:hidden dark:text-ink-100">
                  {item.q}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default PricingPage;
