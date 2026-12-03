import { VERTICALS, getVertical } from "@/lib/verticals";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import PortalHeader from "@/components/portal-nav";
import { supabase } from "@/integrations/supabase/client";
import { getAdminReferrals, type AdminReferralRow } from "@/lib/referral.functions";

export const Route = createFileRoute("/admin/referrals")({
  head: () => ({
    meta: [
      { title: "الدعوات — لوحة كورسي" },
      { name: "description", content: "صفحة داخلية للمشرفين لمتابعة دعوات الأصدقاء والخصومات." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "الدعوات — لوحة كورسي" },
      { property: "og:description", content: "متابعة دعوات الأصدقاء والخصومات للمشرفين." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminReferralsPage,
});

const STATUS_AR: Record<string, string> = { invited: "تم إرسال الدعوة", signed_up: "انضم", purchased: "اشترى", rewarded: "تم منح الخصم", voided: "ملغاة" };
const day = (d: string) => (d ? d.slice(0, 10) : "");

function AdminReferralsPage() {
  const load = useServerFn(getAdminReferrals);
  const [state, setState] = useState<"loading" | "signed_out" | "forbidden" | "error" | "ready">("loading");
  const [vertical, setVertical] = useState("all");
  const [rows, setRows] = useState<AdminReferralRow[]>([]);

  useEffect(() => {
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return setState("signed_out");
      try {
        const res = await load();
        if (!res.ok) return setState(res.reason);
        setRows(res.rows); setState("ready");
      } catch { setState("error"); }
    });
  }, [load]);

  const filteredRows = rows.filter((r) => vertical === "all" || r.vertical === vertical);
  const totals = [
    ["الدعوات", filteredRows.length],
    ["التسجيلات", filteredRows.filter((r) => r.signed_up_at).length],
    ["المشتريات", filteredRows.filter((r) => r.purchased_at).length],
    ["الخصومات الممنوحة", filteredRows.filter((r) => r.reward_code).length],
  ] as const;

  return (
    <div className="ai-dashboard" dir="rtl">
      <PortalHeader />
      <main className="ai-page-main ai-page-wide ai-admin" data-page="admin-referrals">
        <div className="ai-page-head">
          <h1>الدعوات</h1>
          <nav className="ai-page-links" aria-label="صفحات المشرف">
            <Link to="/admin/data">مركز البيانات</Link>
            <Link to="/admin/emails">رسائل البريد التجريبية</Link>
          </nav>
        </div>
        {state === "loading" && <p className="ai-muted">جاري التحميل...</p>}
        {state === "signed_out" && <div className="dashboard-glass">يجب تسجيل الدخول أولاً. <Link to="/login" style={{ color: "var(--dashboard-cyan)", fontWeight: 700 }}>تسجيل الدخول</Link></div>}
        {state === "forbidden" && <div className="dashboard-glass">هذه الصفحة مخصّصة للمشرفين فقط.</div>}
        {state === "error" && <div className="dashboard-glass">تعذّر تحميل البيانات.</div>}
        {state === "ready" && (
          <>
            <label className="ai-field" style={{ maxWidth: 320 }}>الدورة
              <select aria-label="تصفية حسب الدورة" value={vertical} onChange={(e) => setVertical(e.target.value)} className="ai-input">
                <option value="all">كل الدورات</option>
                {Object.values(VERTICALS).map((v) => <option key={v.id} value={v.id}>{v.courseName}</option>)}
              </select>
            </label>
            <div className="ai-stat-grid">
              {totals.map(([l, n]) => (
                <div key={l} className="dashboard-glass" style={{ textAlign: "center" }}>
                  <strong>{n}</strong>
                  <span>{l}</span>
                </div>
              ))}
            </div>
            <div className="dashboard-glass ai-table-card">
              <table>
                <thead>
                  <tr>{["الدورة", "اسم الداعي", "بريد الداعي", "اسم الصديق", "بريد الصديق", "الحالة", "كود الصديق", "كود المكافأة", "تاريخ الدعوة", "تاريخ التسجيل", "تاريخ الشراء", "تاريخ المكافأة"].map((h) => (
                    <th key={h}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {filteredRows.length === 0 && <tr><td colSpan={12} style={{ color: "var(--text-secondary)" }}>لا توجد دعوات بعد.</td></tr>}
                  {filteredRows.map((r, i) => (
                    <tr key={i}>
                      {[getVertical(r.vertical).courseName, r.referrer_name, r.referrer_email, r.friend_name, r.friend_email, STATUS_AR[r.status] ?? r.status, r.friend_code, r.reward_code, day(r.created_at), day(r.signed_up_at), day(r.purchased_at), day(r.reward_issued_at)].map((v, j) => (
                        <td key={j}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
