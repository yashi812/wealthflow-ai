// ============================================================================
// WealthFlow AI — Paddle webhook signature verification (server-only)
//
// Kept in its own module because it needs node:crypto: importing it from a file
// that a client component also imports would drag node:crypto into the browser
// bundle. Only src/routes/api/webhooks/paddle.ts imports this.
//
// Header: `Paddle-Signature: ts=1700000000;h1=<hex hmac>`
// Signed payload: `${ts}:${rawBody}`, HMAC-SHA256 with PADDLE_WEBHOOK_SECRET.
// ============================================================================
import { createHmac, timingSafeEqual } from "node:crypto";
import { paddleWebhookSecret } from "./paddle";

const MAX_SIGNATURE_AGE_SECONDS = 300;

export function verifyPaddleSignature(
  rawBody: string,
  signatureHeader: string | null
): { ok: boolean; reason?: string } {
  const secret = paddleWebhookSecret();
  if (!secret) return { ok: false, reason: "webhook secret not configured" };
  if (!signatureHeader) return { ok: false, reason: "missing signature header" };

  let ts: string | null = null;
  const h1: string[] = [];
  for (const part of signatureHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k === "ts") ts = v;
    else if (k === "h1") h1.push(v);
  }
  if (!ts || h1.length === 0) return { ok: false, reason: "malformed signature" };

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(ts));
  if (!Number.isFinite(age) || age > MAX_SIGNATURE_AGE_SECONDS) {
    return { ok: false, reason: "signature timestamp outside tolerance" };
  }

  const expected = createHmac("sha256", secret)
    .update(`${ts}:${rawBody}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  for (const candidate of h1) {
    const gotBuf = Buffer.from(candidate, "utf8");
    if (gotBuf.length === expectedBuf.length && timingSafeEqual(gotBuf, expectedBuf)) {
      return { ok: true };
    }
  }
  return { ok: false, reason: "signature mismatch" };
}

