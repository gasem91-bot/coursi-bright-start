import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { createAiUpgradeCheckout, getUpgradeStatus, type UpgradeStatus } from "@/lib/upgrade.functions";
import { useIsNative } from "@/lib/native";
import { IapBuyButton } from "@/components/iap-buy-button";
import PortalHeader from "@/components/portal-nav";

export const Route = createFileRoute("/upgrade")({
  component: UpgradePage,
  head: () => ({
    meta: [
      { title: "أضف مساعد الذكاء الاصطناعي — COURSI" },
      { name: "description", content: "أضف مساعد كورسي الذكي على تيليجرام إلى اشتراكك في الكورس مقابل ١٤ دولاراً لمرة واحدة." },
      { property: "og:title", content: "أضف مساعد الذكاء الاصطناعي — COURSI" },
      { property: "og:description", content: "ترقية لمرة واحدة تفتح مساعد كورسي الذكي على تيليجرام." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function UpgradePage() {
  const navigate = useNavigate();
  const native = useIsNative();
  const loadStatus = useServerFn(getUpgradeStatus);
  const startCheckout = useServerFn(createAiUpgradeCheckout);
  const [status, setStatus] = useState<UpgradeStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("success")) toast.success("تم الدفع بنجاح — تحقق من بريدك لرابط المساعد");
    if (params.get("canceled")) toast.info("تم إلغاء عملية الدفع");
  }, []);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate({ to: "/login" });
        return;
      }
      try {
        setStatus(await loadStatus());
      } catch {
        toast.error("تعذّر تحميل حالة اشتراكك");
      }
      setLoading(false);
    })();
  }, [navigate, loadStatus]);

  const onUpgrade = async () => {
    setBusy(true);
    try {
      const res = await startCheckout();
      if ("url" in res) {
        window.location.href = res.url;
        return;
      }
      toast.error(
        res.error === "already_active"
          ? "المساعد مفعّل في حسابك بالفعل"
          : res.error === "not_eligible"
            ? "هذه الترقية متاحة لمشتركي الكورس فقط"
            : "تعذّر فتح صفحة الدفع، حاول مرة أخرى",
      );
    } catch {
      toast.error("تعذّر فتح صفحة الدفع، حاول مرة أخرى");
    }
    setBusy(false);
  };

  const shell = (children: React.ReactNode) => (
    <div className="ai-dashboard" dir="rtl">
      <PortalHeader />
      <main className="ai-page-main ai-page-narrow" data-page="upgrade">{children}</main>
    </div>
  );

  if (loading) {
    return shell(<p className="ai-muted" style={{ textAlign: "center", marginTop: 40 }}>جاري التحميل...</p>);
  }

  return shell(
    <>
      <h1>أضف مساعد الذكاء الاصطناعي</h1>

      <section className="dashboard-glass offer-card-accent">
        <span className="dashboard-pill">إضافة لمرة واحدة</span>
        <div className="ai-price" style={{ marginTop: 12 }}>
          <bdi>$14</bdi>
        </div>
        <ul className="ai-check-list" style={{ marginTop: 10 }}>
          <li>مساعد ذكي بالعربية على تيليجرام على مدار الساعة</li>
          <li>يشرح دروس مستواك ويجيب عن أسئلتك</li>
          <li>دفعة واحدة، بدون اشتراك شهري</li>
        </ul>

        {status?.tier === "course_ai" ? (
          <p style={{ color: "var(--dashboard-cyan)", fontWeight: 700, marginTop: 18 }}>
            المساعد مفعّل في حسابك بالفعل ✓
          </p>
        ) : status?.eligible ? (
          native ? (
            <IapBuyButton
              productId="coursi_tutor_topup"
              label="أضف المساعد الآن"
              onSuccess={async () => setStatus(await loadStatus())}
              style={{ marginTop: 20 }}
            />
          ) : (
            <button onClick={onUpgrade} disabled={busy} className="ai-primary-btn ai-btn-block" style={{ marginTop: 20 }}>
              {busy ? "جاري التحويل..." : <>أضف المساعد الآن — <bdi>$14</bdi></>}
            </button>
          )
        ) : (
          <p className="ai-muted" style={{ marginTop: 18 }}>
            هذه الترقية متاحة لمن اشترى الكورس فقط. إذا كنت تعتقد أن هناك خطأ، تواصل مع الدعم
          </p>
        )}
      </section>
    </>,
  );
}
