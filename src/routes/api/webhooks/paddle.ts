// ============================================================================
// POST /api/webhooks/paddle — Paddle Billing webhook receiver
//
// * Verifies the `Paddle-Signature` header (HMAC-SHA256 over "<ts>:<rawBody>"
//   with PADDLE_WEBHOOK_SECRET) before reading a single byte of the payload.
// * Idempotent on Paddle's event id: paddle_webhook_events has the event id as
//   PRIMARY KEY, so a retried delivery is acknowledged without being re-applied.
// * Upserts the org's row in `subscriptions`, matched by customData.orgId (set
//   at checkout), or by the Paddle customer / subscription id on file.
// * Never throws on unknown events — it acknowledges them so Paddle stops
//   retrying, and returns 503 while PADDLE_WEBHOOK_SECRET is unset.
// ============================================================================
import { createFileRoute } from "@tanstack/react-router";
import { sql } from "~/db";
import { paddleWebhookSecret } from "~/lib/payments/paddle";
import { verifyPaddleSignature } from "~/lib/payments/verify";
import { applyEvent } from "~/lib/payments/apply";

const SUBSCRIPTION_EVENTS = new Set([
  "subscription.created",
  "subscription.activated",
  "subscription.updated",
  "subscription.canceled",
  "subscription.past_due",
  "subscription.trialing",
  "subscription.paused",
  "subscription.resumed",
]);

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/webhooks/paddle")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawBody = await request.text();

        if (!paddleWebhookSecret()) {
          return json(
            { ok: false, error: "Paddle webhook secret is not configured." },
            503
          );
        }

        const verdict = verifyPaddleSignature(
          rawBody,
          request.headers.get("paddle-signature")
        );
        if (!verdict.ok) {
          return json({ ok: false, error: verdict.reason ?? "invalid signature" }, 401);
        }

        let event: any;
        try {
          event = JSON.parse(rawBody);
        } catch {
          return json({ ok: false, error: "invalid JSON body" }, 400);
        }

        const eventId: string | null = event?.event_id ?? null;
        const eventType: string = String(event?.event_type ?? "");
        if (!eventId) return json({ ok: false, error: "missing event_id" }, 400);

        const db = sql();

        // Idempotency gate. A duplicate delivery returns 200 and changes nothing.
        let claimed: any[] = [];
        try {
          claimed = await db`
            INSERT INTO paddle_webhook_events (event_id, event_type)
            VALUES (${eventId}, ${eventType})
            ON CONFLICT (event_id) DO NOTHING
            RETURNING event_id
          `;
        } catch (e: any) {
          return json({ ok: false, error: `event log failed: ${e?.message}` }, 500);
        }
        if (claimed.length === 0) {
          return json({ ok: true, duplicate: true, event_id: eventId });
        }

        const data: any = event?.data ?? {};

        if (!SUBSCRIPTION_EVENTS.has(eventType) && eventType !== "transaction.completed") {
          return json({ ok: true, ignored: eventType, event_id: eventId });
        }

        try {
          const result = await applyEvent(db, eventType, data);
          if (result.orgId) {
            await db`
              UPDATE paddle_webhook_events
              SET organization_id = ${result.orgId}
              WHERE event_id = ${eventId}
            `.catch(() => undefined);
          }
          return json({ ok: true, event_id: eventId, ...result });
        } catch (e: any) {
          // Release the idempotency claim so Paddle's retry can re-apply it.
          await db`
            DELETE FROM paddle_webhook_events WHERE event_id = ${eventId}
          `.catch(() => undefined);
          return json({ ok: false, error: e?.message ?? "processing failed" }, 500);
        }
      },
    },
  },
});
