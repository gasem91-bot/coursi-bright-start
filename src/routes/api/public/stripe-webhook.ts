import { createFileRoute } from "@tanstack/react-router";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

import { fulfillCheckout, isAiCheckout, resolvePaidEgpCheckout, type CheckoutLineItem } from "@/lib/stripe-fulfillment.server";

// Iterate every page: a shared-account checkout may place its AI item later.
type AiCheckoutMatch = { priceId: string; egpItem?: CheckoutLineItem };

async function aiCheckoutPrice(stripe: Stripe, session: Stripe.Checkout.Session): Promise<AiCheckoutMatch | null> {
  const metadata = (session.metadata ?? {}) as Record<string, string | undefined>;
  let aiPrice: string | null = null;
  let egp: AiCheckoutMatch | null = null;
  for await (const item of stripe.checkout.sessions.listLineItems(session.id, { limit: 100 })) {
    const priceId = item.price?.id || "";
    if (aiPrice === null && isAiCheckout(priceId, metadata)) aiPrice = priceId;
    if (egp === null) {
      // Egyptian-pound order: inline price on an AI product, paid in full.
      const product = item.price?.product;
      const egpItem: CheckoutLineItem = {
        productId: typeof product === "string" ? product : product?.id ?? "",
        currency: item.currency ?? item.price?.currency ?? "",
        unitAmount: item.price?.unit_amount ?? null,
        quantity: item.quantity ?? null,
      };
      const paid = resolvePaidEgpCheckout({
        egpItem, paymentStatus: session.payment_status ?? null,
        amountTotal: session.amount_total ?? null, currency: session.currency ?? null, metadata,
      });
      if (paid) egp = { priceId, egpItem };
    }
  }
  // The six USD prices and upgrade metadata keep priority, exactly as before.
  if (aiPrice !== null) return { priceId: aiPrice };
  if (isAiCheckout("", metadata)) return { priceId: "" };
  return egp;
}

// A late or retried delivery must not activate an order already refunded.
async function isAlreadyRefunded(stripe: Stripe, session: Stripe.Checkout.Session): Promise<boolean> {
  const intentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
  if (!intentId) return false;
  const intent = await stripe.paymentIntents.retrieve(intentId, { expand: ["latest_charge"] });
  const charge = intent.latest_charge;
  if (!charge || typeof charge === "string") return false;
  return charge.refunded || (charge.amount_refunded ?? 0) > 0;
}

async function sendWelcomeEmail(
  email: string,
  level: string,
  tier: string,
  loginLink: string,
  resendApiKey: string,
): Promise<void> {
  const { buildWelcomeHtml, WELCOME_SUBJECT } = await import("@/lib/welcome-email.server");
  const html = buildWelcomeHtml(level, tier, loginLink, email);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "كورسي <support@coursi.ai>",
      to: [email],
      subject: WELCOME_SUBJECT,
      html,
    }),
  });
  if (!res.ok) {
    console.error("[stripe-webhook] Resend error:", res.status, await res.text());
  }
}

const INTERNAL_NOTIFY_TO = "info.coursi.ai@gmail.com";

async function sendInternalSaleNotification(
  params: {
    email: string;
    name: string;
    level: string;
    tier: string;
    amount: number;
    currency: string;
    sessionId: string;
    mode: string;
  },
  resendApiKey: string,
): Promise<void> {
  const { email, name, level, tier, amount, currency, sessionId, mode } = params;
  const kind = mode === "subscription" ? "Subscription" : "Purchase";
  const rows: Array<[string, string]> = [
    ["Type", kind],
    ["Name", name || "—"],
    ["Email", email],
    ["Vertical", "AI"],
    ["Level", level],
    ["Tier", tier],
    ["Amount", `${amount.toFixed(2)} ${currency}`],
    ["Stripe session", sessionId],
  ];
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111">
    <h2 style="margin:0 0 12px">New ${kind.toLowerCase()} — Coursi AI</h2>
    <table cellpadding="6" style="border-collapse:collapse">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="border:1px solid #ddd;background:#f6f6f6"><b>${k}</b></td><td style="border:1px solid #ddd">${v}</td></tr>`,
        )
        .join("")}
    </table>
  </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "كورسي <support@coursi.ai>",
      to: [INTERNAL_NOTIFY_TO],
      subject: `New ${kind.toLowerCase()}: ${email} — ${level} / ${tier} — ${amount.toFixed(2)} ${currency}`,
      html,
    }),
  });
  if (!res.ok) {
    console.error("[stripe-webhook] internal notification error:", res.status, await res.text());
  }
}

// Promo/coupon code used on the checkout (e.g. LTO10), or null.
async function lookupPromoCode(stripe: Stripe, sessionId: string): Promise<string | null> {
  try {
    const full = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["total_details.breakdown.discounts.discount.promotion_code"],
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const discounts = ((full.total_details as any)?.breakdown?.discounts ?? []) as any[];
    for (const d of discounts) {
      const pc = d?.discount?.promotion_code;
      const code = typeof pc === "object" && pc ? pc.code : null;
      const promo = code || d?.discount?.coupon?.name || d?.discount?.coupon?.id || null;
      if (promo) return promo;
    }
  } catch (e) {
    console.error("[stripe-webhook] promo lookup failed:", e);
  }
  return null;
}

export const Route = createFileRoute("/api/public/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
        // Must be THIS portal's own database — the same one the portal front-end
        // authenticates against, otherwise the magic link logs into nothing.
        const supabaseUrl = process.env.SUPABASE_URL;
        const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        const resendApiKey = process.env.RESEND_API_KEY;

        if (!stripeSecretKey || !webhookSecret || !supabaseUrl || !supabaseServiceRoleKey || !resendApiKey) {
          console.error("[stripe-webhook] missing required env vars");
          return new Response("Server misconfigured", { status: 500 });
        }

        const signature = request.headers.get("stripe-signature");
        if (!signature) {
          return new Response("Missing signature", { status: 400 });
        }

        const body = await request.text();
        const stripe = new Stripe(stripeSecretKey, { apiVersion: "2024-06-20" as Stripe.LatestApiVersion });

        let event: Stripe.Event;
        try {
          event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
        } catch (err) {
          console.error("[stripe-webhook] signature verification failed:", err);
          return new Response("Invalid signature", { status: 400 });
        }

        if (event.type === "charge.refunded") {
          const { processReferralRefund } = await import("@/lib/referral-backend.server");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          try {
            await processReferralRefund(supabaseAdmin, stripe, event.data.object as Stripe.Charge);
            const { synchronizeSessionWallets } = await import("@/lib/wallet-stripe.server");
            const charge = event.data.object as Stripe.Charge;
            const intent = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
            if (intent) {
              const sessions = await stripe.checkout.sessions.list({ payment_intent: intent, limit: 100 });
              for (const session of sessions.data) {
                await synchronizeSessionWallets(supabaseAdmin, stripe, session);
                if (await aiCheckoutPrice(stripe, session) !== null) {
                  // Only this AI session's entitlement, never a bundle activation
                  // or a newer purchase now occupying the same subscription row.
                  const { error } = await supabaseAdmin.from("subscriptions")
                    .update({ status: "inactive", cancelled_at: new Date().toISOString() })
                    .eq("stripe_session_id", session.id).eq("status", "active");
                  if (error) throw error;
                }
              }
            }
            return Response.json({ received: true });
          } catch {
            return new Response("Referral refund processing failed", { status: 500 });
          }
        }

        if (event.type !== "checkout.session.completed") {
          return Response.json({ received: true });
        }

        const session = event.data.object as Stripe.Checkout.Session;
        const email = session.customer_email || session.customer_details?.email;
        if (!email) return new Response("No email", { status: 400 });

        const admin = createClient(supabaseUrl, supabaseServiceRoleKey, {
          auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
        });
        const amount = session.amount_total ? session.amount_total / 100 : 0;
        const currency = session.currency?.toUpperCase() || "USD";
        const name = session.customer_details?.name || "";
        const mode = session.mode || "payment";

        try {
          let match = await aiCheckoutPrice(stripe, session);
          if (match?.egpItem && await isAlreadyRefunded(stripe, session)) {
            console.log(`[stripe-webhook] session ${session.id} EGP order already refunded — not activated`);
            match = null;
          }
          const priceId = match ? match.priceId : null;
          const promoCode = await lookupPromoCode(stripe, session.id);
          const { synchronizeSessionWallets } = await import("@/lib/wallet-stripe.server");
          await synchronizeSessionWallets(admin, stripe, session, promoCode);
          const { processReferralCheckout } = await import("@/lib/referral-backend.server");
          // Preserve historical paid evidence before existing fulfillment updates
          // the buyer's latest subscription row.
          const { data: priorProfile, error: priorError } = await admin.from("profiles").select("id").ilike("email", email.trim().toLowerCase()).maybeSingle();
          if (priorError) throw priorError;
          if (priceId === null) {
            if (priorProfile) {
              await processReferralCheckout(admin, stripe, session, priorProfile.id, { stripe: stripeSecretKey, email: resendApiKey }, promoCode);
              await synchronizeSessionWallets(admin, stripe, session, promoCode);
            }
            console.log(`[stripe-webhook] session ${session.id} ignored — not_ai`);
            return Response.json({ received: true, ignored: "not_ai" });
          }
          if (priorProfile) {
            const { data: priorPaid, error: paidError } = await admin.from("subscriptions").select("stripe_session_id,purchased_at,created_at,amount,amount_paid_cents").eq("user_id", priorProfile.id).gt("amount", 0);
            if (paidError) throw paidError;
            for (const paid of priorPaid ?? []) {
              const { error: ledgerError } = await admin.from("referral_paid_purchases").upsert({
                session_id: paid.stripe_session_id || `legacy-${priorProfile.id}`,
                user_id: priorProfile.id, paid_at: paid.purchased_at || paid.created_at,
                amount_usd: paid.amount_paid_cents == null ? paid.amount : paid.amount_paid_cents / 100,
              }, { onConflict: "session_id", ignoreDuplicates: true });
              if (ledgerError) throw ledgerError;
            }
          }
          const result = await fulfillCheckout(admin, {
            sessionId: session.id,
            email,
            priceId,
            metadata: (session.metadata ?? {}) as Record<string, string | undefined>,
            clientReferenceId: session.client_reference_id ?? null,
            amountTotal: session.amount_total ?? null,
            currency: session.currency ?? null,
            createdUnix: session.created ?? null,
            promoCode,
            ...(match?.egpItem ? { egpItem: match.egpItem, paymentStatus: session.payment_status ?? null } : {}),
          });

          if (result.kind === "duplicate") {
            const { data: buyer } = await admin.from("profiles").select("id").ilike("email", email.trim().toLowerCase()).maybeSingle();
            if (buyer) {
              const { applySignupReferral } = await import("@/lib/referral-backend.server");
              await applySignupReferral(buyer.id, { stripe: stripeSecretKey, email: resendApiKey });
              await processReferralCheckout(admin, stripe, session, buyer.id, { stripe: stripeSecretKey, email: resendApiKey }, promoCode);
              await synchronizeSessionWallets(admin, stripe, session, promoCode);
            }
            console.log(`[stripe-webhook] session ${session.id} already processed — skipped`);
            return Response.json({ received: true, duplicate: true });
          }

          const processReferral = async () => {
            if (!priorProfile && session.client_reference_id && /^[A-HJ-NP-Z2-9]{8}$/.test(session.client_reference_id)) {
              const { error: captureError } = await admin.from("referral_signup_claims").upsert({ user_id: result.userId, referral_code: session.client_reference_id }, { onConflict: "user_id", ignoreDuplicates: true });
              if (captureError) throw captureError;
              const { applySignupReferral } = await import("@/lib/referral-backend.server");
              await applySignupReferral(result.userId, { stripe: stripeSecretKey, email: resendApiKey });
            }
            await processReferralCheckout(admin, stripe, session, result.userId, { stripe: stripeSecretKey, email: resendApiKey }, promoCode);
            await synchronizeSessionWallets(admin, stripe, session, promoCode);
          };

          if (result.kind === "level_upgrade") {
            const { fromLevel, toLevel, keptTier } = result;
            const { buildLevelUpgradeHtml, LEVEL_UPGRADE_SUBJECT } = await import(
              "@/lib/level-upgrade-email.server"
            );
            const mailRes = await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${resendApiKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                from: "كورسي <support@coursi.ai>",
                to: [email],
                subject: LEVEL_UPGRADE_SUBJECT,
                html: buildLevelUpgradeHtml(toLevel, keptTier),
              }),
            });
            if (!mailRes.ok) {
              console.error("[stripe-webhook] level upgrade email error:", mailRes.status, await mailRes.text());
            }
            await sendInternalSaleNotification(
              { email, name, level: `${fromLevel} → ${toLevel}`, tier: `${keptTier} (level upgrade)`, amount, currency, sessionId: session.id, mode },
              resendApiKey,
            );
            console.log(`[stripe-webhook] level upgrade ${fromLevel}→${toLevel} for ${email}`);
            await processReferral();
            return Response.json({ success: true, upgrade: "level_upgrade" });
          }

          if (result.kind === "topup") {
            const { buildAiUpgradeHtml, AI_UPGRADE_SUBJECT, AI_TUTOR_BOT_LINK } = await import(
              "@/lib/ai-upgrade-email.server"
            );
            const res = await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${resendApiKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                from: "كورسي <support@coursi.ai>",
                to: [email],
                subject: AI_UPGRADE_SUBJECT,
                html: buildAiUpgradeHtml(AI_TUTOR_BOT_LINK, result.level),
              }),
            });
            if (!res.ok) {
              console.error("[stripe-webhook] top-up email error:", res.status, await res.text());
            }
            await sendInternalSaleNotification(
              { email, name, level: result.level, tier: "course_ai (top-up)", amount, currency, sessionId: session.id, mode },
              resendApiKey,
            );
            console.log(`[stripe-webhook] AI top-up completed for ${email}`);
            await processReferral();
            return Response.json({ success: true, upgrade: "course_ai_topup" });
          }

          const { level, tier } = result;
          const { data: linkData } = await admin.auth.admin.generateLink({
            type: "magiclink",
            email,
            options: { redirectTo: "https://ai.portal.coursi.ai/dashboard" },
          });
          // Scanner-proof: our /login page redeems the token with JS, so email
          // scanners and in-app browser prefetchers can't burn it.
          const hashed = linkData?.properties?.hashed_token;
          const loginLink = hashed
            ? `https://ai.portal.coursi.ai/login?token_hash=${encodeURIComponent(hashed)}&type=magiclink&redirect=/dashboard`
            : "https://ai.portal.coursi.ai/login";
          await sendWelcomeEmail(email, level, tier, loginLink, resendApiKey);
          await sendInternalSaleNotification(
            { email, name, level, tier, amount, currency, sessionId: session.id, mode },
            resendApiKey,
          );
          console.log(`[stripe-webhook] onboarded ${email} — ${level} ${tier}`);
          await processReferral();
          return Response.json({ success: true });
        } catch (err) {
          console.error("[stripe-webhook] processing error:", err);
          return new Response(JSON.stringify({ error: String(err) }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
