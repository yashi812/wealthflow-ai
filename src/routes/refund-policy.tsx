import { createFileRoute } from "@tanstack/react-router";
import {
  ADDRESS_PLACEHOLDER,
  ENTITY_PLACEHOLDER,
  LEGAL_UPDATED,
  LegalShell,
  SUPPORT_EMAIL,
} from "~/components/legal/LegalShell";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { title: "Refund Policy — WealthFlow AI" },
      {
        name: "description",
        content:
          "How trials, cancellations and refunds work for WealthFlow AI subscriptions, billed through Paddle as Merchant of Record.",
      },
    ],
  }),
  component: RefundPolicyPage,
});

function RefundPolicyPage() {
  return (
    <LegalShell
      title="Refund Policy"
      updated={LEGAL_UPDATED}
      intro={
        <>
          We want the trial to be the low-risk part. Start with 14 days free, no card
          required — you are only charged once you choose a paid plan.
        </>
      }
    >
      <h2>1. Free trial</h2>
      <p>
        Every self-serve plan starts with a 14-day free trial that does not require a
        payment method. No charge is made during the trial. If you do not pick a paid plan
        before the trial ends, the account becomes read-only and you are not billed.
      </p>

      <h2>2. Monthly subscriptions</h2>
      <p>
        Paid plans are billed monthly in advance and renew automatically until cancelled.
        You can cancel any time from Settings → Billing. Cancelling stops future renewals;
        your plan stays active until the end of the period you have already paid for, and
        we do not charge you again.
      </p>

      <h2>3. When we refund</h2>
      <ul>
        <li>
          <strong>Duplicate or incorrect charge</strong> — refunded in full once we confirm
          it.
        </li>
        <li>
          <strong>Charged after cancelling</strong> — refunded in full.
        </li>
        <li>
          <strong>First paid month, requested within 14 days</strong> — we refund the first
          month's charge if the product did not work as described for you. Tell us what went
          wrong so we can fix it for other firms.
        </li>
        <li>
          <strong>Service unavailable for a sustained period</strong> — we may refund or
          credit the affected time at our discretion.
        </li>
      </ul>

      <h2>4. When we do not refund</h2>
      <ul>
        <li>Periods already used after the first paid month, where the service worked.</li>
        <li>
          Requests made more than 14 days after the charge, except for duplicate or
          incorrect charges.
        </li>
        <li>Accounts closed for breaching our Terms, including unlawful outreach.</li>
      </ul>

      <h2>5. How to request a refund</h2>
      <p>
        Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> from the address on
        your account with your firm name and the charge date, or use the link on your Paddle
        receipt. We reply within 5 business days. Approved refunds are issued by Paddle to
        the original payment method and typically arrive within 5–10 business days,
        depending on your bank.
      </p>

      <h2>6. Who handles payments</h2>
      <p>
        Our order process is conducted by our online reseller <strong>Paddle.com</strong>,
        the Merchant of Record for all our orders. Paddle handles billing, payment
        processing, applicable sales tax and VAT, and returns, and its own buyer terms apply
        to the payment transaction. This policy explains how we decide refunds for
        subscriptions; where Paddle's terms give you a stronger right, those rights apply.
      </p>

      <h2>7. Statutory rights</h2>
      <p>
        Nothing in this policy limits consumer rights that cannot be excluded by law. Where
        you buy as a consumer in the UK or EU you may have a statutory right to cancel
        within 14 days of purchase; because the service starts immediately when you upgrade,
        contact us and we will apply the law that applies to your purchase.
      </p>

      <h2>8. Contact</h2>
      <p>
        {ENTITY_PLACEHOLDER}, {ADDRESS_PLACEHOLDER} — refund questions:{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
    </LegalShell>
  );
}

export default RefundPolicyPage;
