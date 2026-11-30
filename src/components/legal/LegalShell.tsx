import type { ReactNode } from "react";
import { Nav } from "~/components/Nav";
import { Footer } from "~/components/Footer";

/**
 * Shared shell for the public legal pages (Terms, Privacy, Refund Policy).
 * Paddle's seller review requires these to exist and to be reachable without
 * signing in, so they use the public marketing chrome and stay plain and
 * honest — no invented entity details.
 */
export function LegalShell({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white text-ink-900 dark:bg-ink-950 dark:text-ink-100">
      <Nav />
      <main className="mx-auto w-full max-w-3xl px-5 pt-28 pb-20 sm:px-8 sm:pt-32">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-2 text-xs text-ink-400 dark:text-ink-500">Last updated: {updated}</p>
        {intro ? (
          <div className="mt-6 rounded-2xl border border-brand-200/70 bg-brand-50/60 p-5 text-sm leading-relaxed text-ink-600 dark:border-brand-800/60 dark:bg-brand-950/30 dark:text-ink-300">
            {intro}
          </div>
        ) : null}
        <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-600 dark:text-ink-300 [&_h2]:mt-8 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-ink-900 [&_h2]:dark:text-ink-100 [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
        <p className="mt-10 rounded-xl border border-ink-200 bg-ink-50 p-4 text-xs leading-relaxed text-ink-500 dark:border-ink-800 dark:bg-ink-900/60 dark:text-ink-400">
          <strong>Placeholder details:</strong> the legal entity name, registered address
          and support email below are placeholders that the operator of this site must
          complete before accepting live payments. Nothing here is legal advice.
        </p>
      </main>
      <Footer />
    </div>
  );
}

export const LEGAL_UPDATED = "August 26, 2026";
export const SUPPORT_EMAIL = "support@wealthflow.ai";
export const SALES_EMAIL = "sales@wealthflow.ai";
export const ENTITY_PLACEHOLDER = "[Legal entity name]";
export const ADDRESS_PLACEHOLDER = "[Registered business address]";
