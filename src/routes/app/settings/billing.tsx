import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Card } from "~/components/ui/Card";
import { Button, ButtonLink } from "~/components/ui/Button";
import { Badge } from "~/components/ui/Badge";
import { createPortalSession, getBillingState, type BillingState } from "~/lib/payments/server";
import { planLabel } from "~/lib/payments/plans";

export const Route = createFileRoute("/app/settings/billing")({
  loader: async () => {
    try {
      return { state: (await getBillingState()) as BillingState };
    } catch {
      return { state: null as BillingState | null };
    }
  },
  component: BillingPage,
});

const STATUS_LABEL: Record<string, string> = {
  trialing: "Free trial",
  active: "Active",
  past_due: "Payment past due",
  canceled: "Cancelled",
  incomplete: "Incomplete",
};

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

function BillingPage() {
  const initial = Route.useLoaderData();
  const [state, setState] = useState<BillingState | null>(initial.state);
  const [portalBusy, setPortalBusy] = useState(false);
  const [portalError, setPortalError] = useState<string | null>(null);
  const [checkoutReturned, setCheckoutReturned] = useState(false);

  // Re-read on mount so the page is correct after a client-side navigation or a
  // return from Paddle checkout, then again if we came back from a checkout.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "success") setCheckoutReturned(true);

    let cancelled = false;
    const load = () =>
      getBillingState()
        .then((s) => {
          if (!cancelled) setState(s as BillingState);
        })
        .catch(() => undefined);
    load();
    if (params.get("checkout") === "success") {
      const t = setTimeout(load, 4000);
      return () => {
        cancelled = true;
        clearTimeout(t);
      };
    }
    return () => {
      cancelled = true;
    };
  }, []);

  async function onManage() {
    setPortalBusy(true);
    setPortalError(null);
    try {
      const res = await createPortalSession();
      if (res.url) window.open(res.url, "_blank", "noopener,noreferrer");
      else setPortalError(res.error ?? "Could not open the billing portal.");
    } catch {
      setPortalError("Could not open the billing portal right now.");
    } finally {
      setPortalBusy(false);
    }
  }

  const status = state?.status ?? "trialing";
  const isPaid = status === "active" || status === "past_due";
  const planName = planLabel(state?.plan ?? "starter");

  return (
    <div className="mx-auto flex max-w-3xl flex-col py-4">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-ink-900 dark:text-white">Billing &amp; plan</h2>
        <p className="mt-1 max-w-xl text-sm text-ink-500 dark:text-ink-400">
          Your subscription, renewal date and payment settings. Payments are processed by
          Paddle, our Merchant of Record, which also handles sales tax and VAT.
        </p>
      </div>

      {checkoutReturned ? (
        <div className="mb-4 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-ink-700 dark:border-brand-800 dark:bg-brand-950/40 dark:text-ink-200">
          Thanks — your checkout is being confirmed. This page updates as soon as Paddle
          confirms the payment (usually a few seconds).
        </div>
      ) : null}

      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
              Current plan
            </p>
            <div className="mt-1 flex items-center gap-2">
              <h3 className="text-xl font-semibold text-ink-900 dark:text-white">
                {planName}
              </h3>
              <Badge tone={status === "active" ? "success" : status === "past_due" ? "danger" : "neutral"}>
                {STATUS_LABEL[status] ?? status}
              </Badge>
            </div>
            <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
              {state?.orgName ? `${state.orgName} · ` : ""}
              {state?.interval === "annual" ? "Annual billing" : "Monthly billing"}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            {state?.hasPaddleCustomer ? (
              <Button onClick={onManage} disabled={portalBusy}>
                {portalBusy ? "Opening…" : "Manage billing"}
              </Button>
            ) : (
              <ButtonLink href="/pricing">View plans</ButtonLink>
            )}
            {portalError ? (
              <p className="max-w-[16rem] text-right text-xs text-danger">{portalError}</p>
            ) : null}
          </div>
        </div>

        <dl className="mt-6 grid gap-4 border-t border-ink-200 pt-5 text-sm sm:grid-cols-2 dark:border-ink-800">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink-400">
              {status === "trialing" ? "Trial ends" : "Renews on"}
            </dt>
            <dd className="mt-1 text-ink-900 dark:text-ink-100">
              {status === "trialing"
                ? fmtDate(state?.trialEndsAt ?? null)
                : fmtDate(state?.currentPeriodEnd ?? null)}
            </dd>
            {status === "trialing" && state?.trialDaysLeft !== null ? (
              <p className="mt-1 text-xs text-ink-400">
                {state?.trialDaysLeft} day{state?.trialDaysLeft === 1 ? "" : "s"} left — no
                card required.
              </p>
            ) : null}
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink-400">
              Billing
            </dt>
            <dd className="mt-1 text-ink-900 dark:text-ink-100">
              {isPaid
                ? `${planName} · ${state?.interval === "annual" ? "annual" : "monthly"}`
                : "Not billed yet"}
            </dd>
            {state?.cancelAtPeriodEnd ? (
              <p className="mt-1 text-xs text-ink-400">
                Cancels at the end of the current period.
              </p>
            ) : null}
          </div>
        </dl>

        {!state?.hasSubscription ? (
          <p className="mt-5 rounded-lg bg-ink-50 p-3 text-xs text-ink-500 dark:bg-ink-900/60 dark:text-ink-400">
            No subscription on file for this workspace yet. Start a plan to unlock paid
            limits — the 14-day trial does not require a card.
          </p>
        ) : null}

        {!state?.paymentsConfigured ? (
          <p className="mt-3 rounded-lg bg-ink-50 p-3 text-xs text-ink-500 dark:bg-ink-900/60 dark:text-ink-400">
            Online checkout is not connected in this environment yet. Plans can still be
            selected from the pricing page once billing is configured.
          </p>
        ) : null}
      </Card>

      <Card className="mt-4 p-6">
        <h3 className="text-base font-semibold text-ink-900 dark:text-white">
          Invoices, payment method &amp; cancellation
        </h3>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
          Use <strong>Manage billing</strong> to update your card, download invoices, or
          cancel. Cancelling stops future renewals; your plan stays active until the end of
          the period you have already paid for.
        </p>
        <p className="mt-3 text-xs text-ink-400 dark:text-ink-500">
          Refunds are covered by our{" "}
          <a href="/refund-policy" className="underline hover:text-ink-600 dark:hover:text-ink-300">
            Refund Policy
          </a>
          . Card details are handled by Paddle and are never stored by WealthFlow AI.
        </p>
      </Card>
    </div>
  );
}

export default BillingPage;
