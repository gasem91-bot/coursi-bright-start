import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getTradingSignInLink } from "@/lib/trading-handoff.functions";
import { TRADING_BRAND_GREEN } from "@/lib/trading-handoff";
import { useIsNative } from "@/lib/native";

const font = "Cairo, 'Noto Sans Arabic', sans-serif";

function useTradingHandoff() {
  const fn = useServerFn(getTradingSignInLink);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const go = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await fn();
      if (r.ok) { window.location.href = r.url; return; }
      setError(r.error === "unverified" ? "يرجى تأكيد بريدك الإلكتروني أولاً" : "تعذّر فتح التداول الآن، حاول مرة أخرى");
    } catch {
      setError("تعذّر فتح التداول الآن، حاول مرة أخرى");
    }
    setBusy(false);
  };
  return { go, busy, error };
}

/** Dashboard card — native app only. */
export function TradingCard() {
  const native = useIsNative();
  const { go, busy, error } = useTradingHandoff();
  if (!native) return null;
  return (
    <section data-trading-entry="card" style={{ border: `1px solid ${TRADING_BRAND_GREEN}`, borderRadius: 16, padding: "20px 24px", marginBottom: 16, background: "var(--card-glass)", fontFamily: font }}>
      <h2 style={{ color: TRADING_BRAND_GREEN, fontWeight: 700, fontSize: 20 }}>📈 التداول</h2>
      <p style={{ color: "var(--text-secondary)", fontSize: 13, margin: "6px 0 14px" }}>ادخل إلى بوابة التداول بنفس حسابك</p>
      <button type="button" onClick={go} disabled={busy} style={{ background: TRADING_BRAND_GREEN, color: "#06281E", border: 0, borderRadius: 30, padding: "10px 22px", fontWeight: 700, fontFamily: font, cursor: "pointer" }}>
        {busy ? "جاري الفتح..." : "افتح التداول ←"}
      </button>
      {error && <p role="alert" style={{ color: "var(--text-secondary)", fontSize: 12, marginTop: 8 }}>{error}</p>}
    </section>
  );
}

/** Navigation entry — native app only. */
export function TradingNavItem({ className, iconClass, labelClass, iconsOnly = false }: { className: string; iconClass?: string; labelClass?: string; iconsOnly?: boolean }) {
  const native = useIsNative();
  const { go, busy } = useTradingHandoff();
  if (!native) return null;
  return (
    <button type="button" data-trading-entry="nav" onClick={go} disabled={busy} className={className} title="التداول" style={{ color: TRADING_BRAND_GREEN, background: "transparent", border: 0, cursor: "pointer", fontFamily: "inherit" }}>
      <span className={iconClass} aria-hidden="true">📈</span>
      {!iconsOnly && <span className={labelClass}>التداول</span>}
    </button>
  );
}
