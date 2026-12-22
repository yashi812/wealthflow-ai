import { useState } from "react";
import { Button, ButtonLink } from "~/components/ui/Button";
import { getCheckoutConfig } from "~/lib/payments/server";
import type { PlanKey } from "~/lib/payments/plans";

// ============================================================================
// Paddle.js checkout button
//
// Loads Paddle.js from Paddle's CDN (no npm dependency), initialises it with the
// CLIENT-SIDE token and opens the overlay checkout for the plan's monthly price
// id. Both the token and the price ids come from server env vars — nothing is
// hardcoded here.
//
// Graceful degradation: if the plan's PADDLE_PRICE_* env var is missing (or
// Paddle is not configured at all), the click falls back to /sign-up, where the
// visitor gets the 14-day free trial. Logged-out visitors are sent to /sign-up
// before any checkout is attempted.
// ============================================================================

declare global {
  interface Window {
    Paddle?: any;
  }
}

const PADDLE_JS_SRC = "https://cdn.paddle.com/paddle/v2/paddle.js";
let paddleLoader: Promise<any> | null = null;

function loadPaddle(): Promise<any> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Paddle.js is browser-only"));
  }
  if (window.Paddle) return Promise.resolve(window.Paddle);
  if (!paddleLoader) {
    paddleLoader = new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = PADDLE_JS_SRC;
      el.async = true;
      el.onload = () => resolve(window.Paddle);
      el.onerror = () => {
        paddleLoader = null;
        reject(new Error("Could not load Paddle.js"));
      };
      document.head.appendChild(el);
    });
  }
  return paddleLoader;
}

type Variant = "primary" | "secondary" | "outline" | "ghost" | "accent";

export function PlanCheckoutButton({
  plan,
  label = "Start free trial",
  variant = "primary",
  className,
  annual = false,
  size = "md",
}: {
  plan: PlanKey;
  label?: string;
  variant?: Variant;
  className?: string;
  /** Annual checkout is not live yet — falls back to the free-trial sign-up. */
  annual?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (annual) {
    return (
      <ButtonLink href="/sign-up" variant={variant} size={size} className={className}>
        {label}
      </ButtonLink>
    );
  }

  async function onClick() {
    setBusy(true);
    setNotice(null);
    try {
      const cfg = await getCheckoutConfig();
      const priceId = cfg.prices?.[plan] ?? null;

      // Not signed in, or payments not configured / no price id for this plan:
      // send the visitor to the free-trial sign-up instead of a dead button.
      if (!cfg.signedIn || !cfg.clientToken || !priceId) {
        window.location.href = "/sign-up";
        return;
      }

      const paddle = await loadPaddle();
      const environment = cfg.environment === "production" ? "production" : "sandbox";
      const successUrl = `${window.location.origin}/app/settings/billing?checkout=success`;

      try {
        paddle.Environment?.set?.(environment);
      } catch {
        /* older Paddle.js versions set the environment in Initialize */
      }

      const initOptions = {
        token: cfg.clientToken,
        environment,
        checkout: {
          settings: {
            displayMode: "overlay",
            theme: "light",
            successUrl,
          },
        },
      };
      if (typeof paddle.Initialize === "function") paddle.Initialize(initOptions);
      else if (typeof paddle.Setup === "function") paddle.Setup(initOptions);

      paddle.Checkout.open({
        items: [{ priceId, quantity: 1 }],
        ...(cfg.email ? { customer: { email: cfg.email } } : {}),
        customData: { orgId: cfg.orgId ?? "" },
        settings: { displayMode: "overlay", theme: "light", successUrl },
      });
    } catch {
      setNotice("Checkout is unavailable right now. You can start the free trial instead.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={className}>
      <Button
        variant={variant}
        size={size}
        className="w-full"
        onClick={onClick}
        disabled={busy}
      >
        {busy ? "Opening checkout…" : label}
      </Button>
      {notice ? (
        <p className="mt-2 text-xs text-ink-500 dark:text-ink-400">
          {notice}{" "}
          <a href="/sign-up" className="font-semibold text-brand-600 dark:text-brand-300">
            Start free trial
          </a>
        </p>
      ) : null}
    </div>
  );
}
