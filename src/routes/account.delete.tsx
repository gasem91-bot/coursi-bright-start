import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { deleteMyAccount, deactivateMyAccount } from "@/lib/delete-account.functions";

import PortalHeader from "@/components/portal-nav";
export const Route = createFileRoute("/account/delete")({
  component: DeleteAccountPage,
  head: () => ({
    meta: [
      { title: "حذف الحساب — كورسي" },
      { name: "description", content: "تعطيل أو حذف حسابك في كورسي." },
      { property: "og:title", content: "حذف الحساب — كورسي" },
      { property: "og:description", content: "تعطيل أو حذف حسابك في كورسي." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
});

const RED = "#EF4444";

type Reason = "no_time" | "content_fit" | "price" | "finished" | "other";
const REASONS: { id: Reason; label: string }[] = [
  { id: "no_time", label: "لم أجد الوقت الكافي" },
  { id: "content_fit", label: "المحتوى لم يناسبني" },
  { id: "price", label: "السعر مرتفع" },
  { id: "finished", label: "أنهيت ما أردت تعلمه" },
  { id: "other", label: "سبب آخر" },
];

function DeleteAccountPage() {
  const navigate = useNavigate();
  const del = useServerFn(deleteMyAccount);
  const pause = useServerFn(deactivateMyAccount);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState<"choice" | "pause" | "delete">("choice");
  const [choice, setChoice] = useState<"pause" | "delete" | null>(null);
  const [reason, setReason] = useState<Reason | null>(null);
  const [comment, setComment] = useState("");
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) navigate({ to: "/login", search: { redirect: "/account/delete" } as never });
      else setReady(true);
    });
  }, [navigate]);

  const exitData = { reason, comment: comment.trim() || null };
  const canDelete = word.trim() === "حذف" && !busy;

  const onDelete = async () => {
    if (!canDelete) return;
    setBusy(true); setError("");
    try {
      const r = await del({ data: exitData });
      if (!r.ok) throw new Error();
      await supabase.auth.signOut().catch(() => {});
      navigate({ to: "/goodbye" });
    } catch {
      setError("تعذّر حذف الحساب الآن. حاول مرة أخرى أو تواصل مع الدعم.");
      setBusy(false);
    }
  };

  const onPause = async () => {
    setBusy(true); setError("");
    try {
      const r = await pause({ data: exitData });
      if (!r.ok) throw new Error();
      await supabase.auth.signOut().catch(() => {});
      window.location.replace("/login?paused=1");
    } catch {
      setError("تعذّر تعطيل الحساب الآن. حاول مرة أخرى أو تواصل مع الدعم.");
      setBusy(false);
    }
  };

  const logout = async () => { await supabase.auth.signOut(); navigate({ to: "/login" }); };

  if (!ready) return <div className="ai-dashboard" />;

  const reasonBlock = (
    <div>
      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>ما السبب؟ (اختياري)</div>
      <div role="radiogroup" style={{ display: "grid", gap: 8 }}>
        {REASONS.map((r) => {
          const on = reason === r.id;
          return (
            <button key={r.id} type="button" role="radio" aria-checked={on} onClick={() => setReason(on ? null : r.id)} className="ai-choice ai-choice-row">
              {on ? "● " : "○ "}{r.label}
            </button>
          );
        })}
      </div>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} placeholder="أخبرنا المزيد إن أردت (اختياري)" dir="rtl"
        className="ai-input" style={{ minHeight: 90, marginTop: 10, fontSize: 16 }} />
    </div>
  );

  const back = (to: () => void) => (
    <button type="button" onClick={to} className="ai-back-btn">→ رجوع</button>
  );

  const card = (id: "pause" | "delete", title: string, desc: string, danger = false) => {
    const on = choice === id;
    return (
      <button type="button" role="radio" aria-checked={on} onClick={() => setChoice(id)} className={danger ? "ai-choice ai-choice-danger" : "ai-choice"}>
        <div style={{ color: danger ? RED : "var(--text-primary)", fontWeight: 800, fontSize: 16, marginBottom: 6 }}>{on ? "● " : "○ "}{title}</div>
        <div style={{ color: "var(--text-secondary)", fontSize: 13, lineHeight: 1.8 }}>{desc}</div>
      </button>
    );
  };

  return (
    <div className="ai-dashboard" dir="rtl" style={{ overflowX: "hidden" }}>
      <PortalHeader />
      <main className="ai-page-main ai-page-narrow" data-page="delete-account">
        {step === "choice" && (
          <>
            {back(() => navigate({ to: "/profile" }))}
            <h1>قبل أن تذهب...</h1>
            <section className="dashboard-glass" style={{ display: "grid", gap: 12 }}>
              <div role="radiogroup" style={{ display: "grid", gap: 12 }}>
                {card("pause", "تعطيل حسابي مؤقتاً", "نحتفظ بتقدمك وشهاداتك، ويمكنك العودة في أي وقت بتسجيل الدخول مرة أخرى.")}
                {card("delete", "حذف حسابي نهائياً", "تُحذف بياناتك الشخصية نهائياً ولا يمكن استرجاعها.", true)}
              </div>
              <button type="button" disabled={!choice} onClick={() => choice && setStep(choice)} className="ai-primary-btn ai-btn-block">متابعة</button>
            </section>
          </>
        )}

        {step === "pause" && (
          <>
            {back(() => setStep("choice"))}
            <h1>تعطيل حسابك مؤقتاً</h1>
            <p className="ai-page-lead" style={{ fontSize: 15 }}>سيتم تسجيل خروجك، وسنحتفظ بكل تقدمك وشهاداتك. للعودة، سجّل الدخول مرة أخرى وأكّد إعادة التفعيل.</p>
            <section className="dashboard-glass" style={{ display: "grid", gap: 16 }}>
              {reasonBlock}
              {error && <p role="alert" style={{ color: RED, fontSize: 13 }}>{error}</p>}
              <button type="button" onClick={onPause} disabled={busy} className="ai-primary-btn ai-btn-block">
                {busy ? "جارٍ التعطيل…" : "تعطيل حسابي مؤقتاً"}
              </button>
            </section>
          </>
        )}

        {step === "delete" && (
          <>
            {back(() => setStep("choice"))}
            <h1>نأسف لرحيلك</h1>
            <p className="ai-page-lead" style={{ fontSize: 15 }}>شكراً لأنك كنت جزءاً من كورسي، سعدنا بمرافقتك في رحلة التعلّم.</p>

            <div className="ai-notice ai-notice-danger">
              <div style={{ color: RED, fontWeight: 800, marginBottom: 10 }}>⚠️ ستفقد نهائياً:</div>
              <ul style={{ fontSize: 14, lineHeight: 2, paddingInlineStart: 20, listStyle: "disc" }}>
                <li>كل تقدمك في الدورات</li>
                <li>نقاط الخبرة والإنجازات والشارات</li>
                <li>جميع الشهادات التي حصلت عليها</li>
                <li>صلاحية الوصول إلى الدورات المدفوعة</li>
              </ul>
              <div style={{ color: RED, fontWeight: 700, marginTop: 10, fontSize: 14 }}>لا يمكن التراجع عن هذا الإجراء</div>
            </div>

            <section className="dashboard-glass" style={{ display: "grid", gap: 12 }}>
              <button type="button" onClick={() => navigate({ to: "/support" })} className="ai-ghost-btn">تواصل مع الدعم بدلاً من ذلك</button>
              <button type="button" onClick={logout} className="ai-ghost-btn">تسجيل الخروج فقط</button>
            </section>

            <section className="dashboard-glass" style={{ display: "grid", gap: 16 }}>
              {reasonBlock}
              <div>
                <label htmlFor="confirm-word" style={{ display: "block", color: "var(--text-secondary)", fontSize: 14, marginBottom: 8 }}>للتأكيد، اكتب كلمة <b style={{ color: RED }}>حذف</b> في الحقل أدناه:</label>
                <input id="confirm-word" value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" dir="rtl" className="ai-input" style={{ fontSize: 16 }} />
              </div>
              {error && <p role="alert" style={{ color: RED, fontSize: 13 }}>{error}</p>}
              <button type="button" onClick={onDelete} disabled={!canDelete} className="ai-primary-btn ai-btn-block" style={{ background: RED }}>
                {busy ? "جارٍ الحذف…" : "حذف حسابي نهائياً"}
              </button>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
