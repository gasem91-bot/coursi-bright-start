// Native-app hand-off to the Trading portal (pure, tested).
// Signed with the same HMAC scheme (signSync) and the same shared secret
// (BUNDLE_ACTIVATION_SECRET) the Trading portal already uses to call this portal.
import { normalizeEmail, signSync } from "./portal-sync";

export const TRADING_HOST = "trading.portal.coursi.ai";
export const TRADING_HANDOFF_URL = `https://${TRADING_HOST}/api/public/native-signin`;
/** Link target the Trading portal uses to come back to this portal's home. */
export const AI_PORTAL_HOME_URL = "https://ai.portal.coursi.ai/dashboard";
export const TRADING_BRAND_GREEN = "#55C8A2";

export async function buildHandoffRequest(secret: string, email: string, displayName: string | null, nowMs: number, eventId: string) {
  const body = JSON.stringify({
    event_id: eventId,
    origin_portal: "ai",
    email: normalizeEmail(email),
    email_verified: true,
    display_name: displayName,
    return_url: AI_PORTAL_HOME_URL,
  });
  const ts = String(Math.floor(nowMs / 1000));
  return { body, headers: { "content-type": "application/json", "x-timestamp": ts, "x-signature": await signSync(secret, ts, body) } };
}

/** Accept only an https link on the Trading host; anything else is rejected. */
export function parseHandoffUrl(json: unknown): string | null {
  const raw = (json as { url?: unknown } | null)?.url;
  if (typeof raw !== "string") return null;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && u.hostname === TRADING_HOST ? u.toString() : null;
  } catch {
    return null;
  }
}
