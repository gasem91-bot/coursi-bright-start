import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { TRADING_HANDOFF_URL, buildHandoffRequest, parseHandoffUrl } from "./trading-handoff";

export type HandoffResult = { ok: true; url: string } | { ok: false; error: "unverified" | "unavailable" };

/** Asks the Trading portal for a one-time sign-in link for the caller's verified email. */
export const getTradingSignInLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<HandoffResult> => {
    const { data } = await context.supabase.auth.getUser();
    const user = data.user;
    if (!user?.email || !user.email_confirmed_at) return { ok: false, error: "unverified" };
    const secret = process.env["BUNDLE_ACTIVATION_SECRET"];
    if (!secret) return { ok: false, error: "unavailable" };
    const { data: profile } = await context.supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
    const name = (profile as { full_name?: string | null } | null)?.full_name ?? null;
    try {
      const req = await buildHandoffRequest(secret, user.email, name, Date.now(), crypto.randomUUID());
      const res = await fetch(TRADING_HANDOFF_URL, { method: "POST", ...req, signal: AbortSignal.timeout(10_000) });
      if (!res.ok) {
        console.warn("[trading-handoff] peer status", res.status);
        return { ok: false, error: "unavailable" };
      }
      const url = parseHandoffUrl(await res.json().catch(() => null));
      return url ? { ok: true, url } : { ok: false, error: "unavailable" };
    } catch {
      return { ok: false, error: "unavailable" };
    }
  });
