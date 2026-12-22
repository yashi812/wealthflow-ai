import { createFileRoute } from "@tanstack/react-router";
import {
  ADDRESS_PLACEHOLDER,
  ENTITY_PLACEHOLDER,
  LEGAL_UPDATED,
  LegalShell,
  SUPPORT_EMAIL,
} from "~/components/legal/LegalShell";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — WealthFlow AI" },
      {
        name: "description",
        content:
          "How WealthFlow AI collects, uses and protects personal data for advisory firms using our client-acquisition platform, including our sub-processors and your data rights.",
      },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalShell
      title="Privacy Policy"
      updated={LEGAL_UPDATED}
      intro={
        <>
          This policy explains what personal data WealthFlow AI processes, why, and the
          choices you have. It covers our own website and application. Prospect data your
          firm imports is controlled by your firm — we process it on your instructions.
        </>
      }
    >
      <h2>1. Who we are</h2>
      <p>
        {ENTITY_PLACEHOLDER}, {ADDRESS_PLACEHOLDER} ("we", "us") operates WealthFlow AI, a
        client-acquisition and lead-management platform for financial advisory firms. For
        the personal data of our customers and website visitors we are the data controller.
        For the prospect data our customers upload or collect through the platform, our
        customer is the controller and we are the processor.
      </p>

      <h2>2. What we collect</h2>
      <ul>
        <li>
          <strong>Account data</strong> — your name, work email address, firm name, and
          sign-in identifiers from our authentication provider. We do not store your
          password.
        </li>
        <li>
          <strong>Billing data</strong> — plan, subscription status, billing period and a
          customer reference. Card and bank details are entered directly with Paddle, our
          Merchant of Record; we never see or store them.
        </li>
        <li>
          <strong>Product data</strong> — the ideal-client criteria you configure, the
          prospects and notes you add, email drafts and their approval status, and
          appointment records.
        </li>
        <li>
          <strong>Usage and technical data</strong> — pages visited, feature usage, browser
          type, and log data needed to keep the service secure and working.
        </li>
        <li>
          <strong>Support communications</strong> — messages you send us and our replies.
        </li>
      </ul>
      <p>
        We do not ask for and do not want sensitive financial data about your prospects
        (such as account balances, net worth, income or holdings). The platform is designed
        to work from business and professional information only.
      </p>

      <h2>3. How we use it</h2>
      <ul>
        <li>To create and secure your account and organisation.</li>
        <li>To provide the product: research summaries, lead scores, drafts and CRM views.</li>
        <li>To bill you, manage trials and subscriptions, and handle refunds.</li>
        <li>To provide support and respond to your requests.</li>
        <li>To monitor reliability, prevent abuse and improve the product.</li>
        <li>To meet legal, tax and accounting obligations.</li>
      </ul>
      <p>
        Our legal bases under the UK/EU GDPR are performance of a contract (providing the
        service), legitimate interests (securing and improving the service, preventing
        abuse) and legal obligation (tax and accounting records). Where we rely on consent
        — for example optional product emails — you can withdraw it at any time.
      </p>

      <h2>4. Service providers</h2>
      <p>
        We use a small number of processors to run the service, under contracts that
        require them to protect your data:
      </p>
      <ul>
        <li>
          <strong>Paddle</strong> — payment processing, subscription billing, sales tax and
          VAT, and Merchant of Record services.
        </li>
        <li>
          <strong>Clerk</strong> — authentication and session management.
        </li>
        <li>
          <strong>Neon</strong> — managed PostgreSQL database hosting.
        </li>
        <li>
          <strong>Cloud hosting and email delivery providers</strong> — application hosting,
          logging and transactional email.
        </li>
      </ul>
      <p>
        We do not sell personal data, and we do not share it for cross-context behavioural
        advertising.
      </p>

      <h2>5. Where data is stored</h2>
      <p>
        Our providers process data in the United States and the European Union. Where data
        leaves the UK or EEA, transfers rely on appropriate safeguards such as the UK
        International Data Transfer Addendum or Standard Contractual Clauses.
      </p>

      <h2>6. How long we keep it</h2>
      <p>
        Account and product data is kept while your account is active. After cancellation
        we keep it for up to 30 days so you can export or reactivate, then delete it, except
        records we must keep for tax and accounting purposes (typically 6–7 years) and
        security logs kept for a short period.
      </p>

      <h2>7. Your rights</h2>
      <p>
        Depending on where you live you may have the right to access, correct, delete,
        restrict or object to processing of your personal data, to data portability, and to
        withdraw consent. To exercise any of these, email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. If your request concerns
        prospect data inside a customer's account, contact that firm — we will help them
        respond. You can also complain to your local data protection authority (in the UK,
        the Information Commissioner's Office).
      </p>

      <h2>8. Cookies</h2>
      <p>
        We use cookies and similar storage that are necessary to sign you in, keep your
        session secure and remember your theme preference. We do not use advertising
        cookies.
      </p>

      <h2>9. Security</h2>
      <p>
        Data is encrypted in transit, access is restricted to the people who need it, and
        each organisation's data is isolated at the database level. No system is perfectly
        secure; if a breach affects your personal data we will notify you and the relevant
        regulator as required by law.
      </p>

      <h2>10. Children</h2>
      <p>
        The service is a business tool for people aged 18 and over. We do not knowingly
        collect data from children.
      </p>

      <h2>11. Changes and contact</h2>
      <p>
        We will post any changes to this policy on this page and update the date above.
        Questions or requests: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
    </LegalShell>
  );
}

export default PrivacyPage;
