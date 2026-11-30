import { createFileRoute } from "@tanstack/react-router";
import {
  ADDRESS_PLACEHOLDER,
  ENTITY_PLACEHOLDER,
  LEGAL_UPDATED,
  LegalShell,
  SUPPORT_EMAIL,
} from "~/components/legal/LegalShell";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — WealthFlow AI" },
      {
        name: "description",
        content:
          "The terms that govern use of WealthFlow AI, a client-acquisition and lead-management platform for financial advisory firms. WealthFlow AI is not a financial advisor.",
      },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalShell
      title="Terms of Service"
      updated={LEGAL_UPDATED}
      intro={
        <>
          WealthFlow AI is a marketing, lead-generation, CRM and workflow-automation
          platform for financial advisory firms. It is <strong>not</strong> a financial
          advisor, broker or portfolio manager, and it does not provide investment advice.
        </>
      }
    >
      <h2>1. Agreement</h2>
      <p>
        These Terms of Service ("Terms") are an agreement between you (the firm and the
        individuals using the account) and {ENTITY_PLACEHOLDER}, {ADDRESS_PLACEHOLDER}
        ("we", "us", "WealthFlow AI"). By creating an account, starting a trial, or using
        the service you agree to these Terms. If you are accepting on behalf of a firm, you
        confirm you are authorised to do so.
      </p>

      <h2>2. The service</h2>
      <p>
        The service helps advisory firms find and research prospective clients, organise
        those prospects in a CRM pipeline, draft personalised outreach, classify replies,
        and book consultations. It does not recommend securities, provide buy or sell
        advice, promise investment returns, or infer a person's net worth, assets or
        income. Any financial content the platform helps you draft is educational and
        informational, and your firm is responsible for reviewing and approving it before
        it is sent.
      </p>

      <h2>3. Accounts and acceptable use</h2>
      <ul>
        <li>You must be at least 18 and use the service for business purposes.</li>
        <li>
          Keep your login credentials secure and tell us promptly about unauthorised use.
        </li>
        <li>
          You are responsible for the data you upload and the messages you send, including
          complying with anti-spam, privacy, marketing and financial-promotion rules that
          apply to your firm (for example the CAN-SPAM Act, UK PECR and GDPR).
        </li>
        <li>
          You must have a lawful basis for contacting each prospect, honour unsubscribe and
          do-not-contact requests, and never use the service to send deceptive or
          unsolicited bulk email.
        </li>
        <li>
          Do not reverse engineer, resell, or use the service to build a competing product,
          or attempt to access another organisation's data.
        </li>
      </ul>

      <h2>4. Subscriptions, billing and taxes</h2>
      <p>
        Paid plans are billed in advance on a monthly basis in US dollars and renew
        automatically until cancelled. Our order process is conducted by our online reseller{" "}
        <strong>Paddle.com</strong>, which is the Merchant of Record for all our orders.
        Paddle handles all customer service enquiries and returns, and is responsible for
        billing, payment processing, and applicable sales tax and VAT. Your card details
        are handled by Paddle and are never stored by us. Prices may change with at least
        30 days' notice before your next renewal.
      </p>

      <h2>5. Free trial</h2>
      <p>
        Self-serve plans include a 14-day free trial that does not require a payment
        method. At the end of the trial you can choose a paid plan; if you do not, the
        account becomes read-only and no charge is made. We may limit trials to one per
        firm.
      </p>

      <h2>6. Cancellation and refunds</h2>
      <p>
        You can cancel at any time from Settings → Billing. Cancellation stops future
        renewals; your plan stays active until the end of the period you have already paid
        for. Refunds are described in our{" "}
        <a href="/refund-policy" className="underline">
          Refund Policy
        </a>
        .
      </p>

      <h2>7. Your data and your prospects' data</h2>
      <p>
        You own the data you put into the service. We process it to provide the service, as
        described in our{" "}
        <a href="/privacy" className="underline">
          Privacy Policy
        </a>
        . Your organisation's data is isolated from other organisations. You are
        responsible for the accuracy and lawfulness of the contact data you import and for
        responding to data-subject requests from the people you contact.
      </p>

      <h2>8. AI features and human review</h2>
      <p>
        Research summaries, lead scores and email drafts are generated automatically from
        the information you provide and are decision support only. They can be incomplete
        or wrong. Your firm must review and approve any outbound message before it is sent,
        and must not treat a score or summary as a financial recommendation or as a
        substitute for professional judgement.
      </p>

      <h2>9. Availability, disclaimers and liability</h2>
      <p>
        We aim to keep the service available and secure but we do not guarantee
        uninterrupted service. To the extent permitted by law, the service is provided
        "as is" and we exclude implied warranties. We are not liable for indirect or
        consequential loss, or for lost profits, revenue or data. Our total liability for
        any claim is limited to the amount you paid us in the 12 months before the claim.
        Nothing in these Terms limits liability that cannot lawfully be limited.
      </p>

      <h2>10. Suspension and termination</h2>
      <p>
        You may stop using the service at any time. We may suspend or terminate an account
        that breaches these Terms, is used for unlawful outreach, or is required to be
        removed by law. Where practical we will give notice and an opportunity to export
        data first.
      </p>

      <h2>11. Changes to these Terms</h2>
      <p>
        We may update these Terms as the product changes. Material changes will be
        announced in the app or by email before they take effect. Continuing to use the
        service after that means you accept the updated Terms.
      </p>

      <h2>12. Contact</h2>
      <p>
        Questions about these Terms: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        Billing and payment questions: Paddle, our Merchant of Record, via the link in your
        receipt, or through Settings → Billing.
      </p>
    </LegalShell>
  );
}

export default TermsPage;
