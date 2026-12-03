import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { sendCertificateEmail } from "@/lib/certificate-email.functions";

import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/contexts/ProfileContext";
import PortalHeader from "@/components/portal-nav";
import CertificateCard from "@/components/certificate-card";
import { BadgeMedallion } from "@/components/badge-medallion";
import { completedCount, isLevelComplete, totalChapters, type Level as CertLevel } from "@/lib/certificate";
import { getMyCertificates, type EarnedCertificate } from "@/lib/exam.functions";
import { buildBadges } from "@/lib/achievement-badges";
import { JOURNEY_LABEL, journeyStatus } from "@/lib/level-journey";
import { getMyBadgeFacts, type StoredBadgeFacts } from "@/lib/achievement-badges.functions";


export const Route = createFileRoute("/achievements")({
  component: AchievementsPage,
  head: () => ({ meta: [
    { title: "إنجازاتي — كورسي للذكاء الاصطناعي" },
    { name: "description", content: "سلسلة تعلّمك ونقاطك وشاراتك وشهاداتك في كورسي للذكاء الاصطناعي." },
    { property: "og:title", content: "إنجازاتي — كورسي للذكاء الاصطناعي" },
    { property: "og:description", content: "سلسلة تعلّمك ونقاطك وشاراتك وشهاداتك في كورسي." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

const font = "Cairo, 'Noto Sans Arabic', sans-serif";

type Level = "beginner" | "intermediate" | "advanced";

function AchievementsPage() {
  const navigate = useNavigate();
  const { profile, streakDays, loading: profileLoading } = useProfile();
  const [completedChapters, setCompletedChapters] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [completedAt, setCompletedAt] = useState<Record<string, Date>>({});
  const [userId, setUserId] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [certs, setCerts] = useState<EarnedCertificate[]>([]);
  const loadCerts = useServerFn(getMyCertificates);
  const [badgeFacts, setBadgeFacts] = useState<StoredBadgeFacts | null>(null);
  const loadBadgeFacts = useServerFn(getMyBadgeFacts);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate({ to: "/login" });
        return;
      }
      setUserId(session.user.id);
      setUserEmail(session.user.email ?? "");
      const { data: progress } = await supabase
        .from("course_progress")
        .select("chapter_id, completed, updated_at")
        .eq("user_id", session.user.id)
        .eq("completed", true);
      const rows = progress ?? [];
      setCompletedChapters(rows.length);
      setCompletedIds(new Set(rows.map((r) => r.chapter_id)));
      const dates: Record<string, Date> = {};
      for (const lvl of ["beginner", "intermediate", "advanced"] as CertLevel[]) {
        const latest = rows
          .filter((r) => r.chapter_id.startsWith(`ai-${lvl}-`))
          .map((r) => new Date(r.updated_at))
          .sort((a, b) => b.getTime() - a.getTime())[0];
        if (latest) dates[lvl] = latest;
      }
      setCompletedAt(dates);
      try {
        setCerts(await loadCerts());
      } catch {
        /* certificates are optional here */
      }
      try {
        setBadgeFacts(await loadBadgeFacts());
      } catch {
        /* without stored facts the two data-based badges stay locked */
      }
      setLoadingProgress(false);
    })();
  }, [navigate, loadCerts, loadBadgeFacts]);

  // Once a level is fully complete, send the branded certificate email (once per level).
  const sendCertEmail = useServerFn(sendCertificateEmail);
  useEffect(() => {
    if (loadingProgress || !userId) return;
    certs.forEach((c) => {
      void sendCertEmail({ data: { level: c.level } }).catch(() => {});
    });
  }, [loadingProgress, userId, certs, sendCertEmail]);


  const streak = streakDays;
  const xp = profile?.xp_points ?? 0;
  const level: Level = (profile?.level as Level) ?? "beginner";
  const loading = profileLoading || loadingProgress;

  const certLevels: CertLevel[] = ["beginner", "intermediate", "advanced"];
  const certByLevel = new Map(certs.map((c) => [c.level, c]));
  const earnedCerts = certLevels.filter((l) => certByLevel.has(l));
  const certificates = earnedCerts.length;
  const userName =
    profile?.display_name?.trim() || (profile?.email || userEmail || "").split("@")[0] || "طالب كورسي";


  // A level below the student's own, with no certificate, was never studied here.
  const skipped = (l: CertLevel) => journeyStatus(l, level, new Set(earnedCerts)) === "skipped";

  const badges = buildBadges({
    completedIds,
    streakDays: streak,
    certificates,
    signupRank: badgeFacts?.signupRank ?? null,
    examScores: badgeFacts?.examScores ?? [],
  });

  const nextMilestone = Math.max(100, Math.ceil((xp + 1) / 100) * 100);
  const progressPct = ((xp % 100) / 100) * 100;

  if (loading) {
    return (
      <div className="ai-dashboard" dir="rtl" role="status" aria-label="جاري التحميل" aria-busy="true">
        <div className="dashboard-skeleton-nav"><span className="dashboard-skeleton-line" /></div>
        <main className="ai-page-main dashboard-skeleton" aria-hidden="true">
          <section className="dashboard-glass dashboard-skeleton-welcome"><span className="dashboard-skeleton-line" /><span className="dashboard-skeleton-line" /></section>
          <section className="dashboard-glass dashboard-skeleton-card"><span className="dashboard-skeleton-line" /><span className="dashboard-skeleton-line" /></section>
        </main>
      </div>
    );
  }

  return (
    <div className="ai-dashboard" dir="rtl" style={{ fontFamily: font }}>
      <PortalHeader />
      <main className="ai-page-main">
        <h1>إنجازاتي</h1>

        {/* Streak */}
        <section className="dashboard-glass" style={{ textAlign: "center" }} data-streak-card>
          <div style={{ fontSize: 44 }}>🔥</div>
          <div className="ai-gradient-number" style={{ fontSize: 56 }} data-testid="achievements-streak">{streak}</div>
          <div style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 16, marginTop: 6 }}>أيام متواصلة من التعلّم</div>
          <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 6 }}>
            {streak === 0 ? "ابدأ اليوم وابنِ سلسلتك" : "استمر يومياً للحفاظ على سلسلتك 🔥"}
          </p>
        </section>

        {/* XP */}
        <section className="dashboard-glass">
          <div style={{ color: "var(--text-primary)", fontSize: 14, fontWeight: 700 }}>⭐ مجموع نقاط XP</div>
          <div className="ai-gradient-number" style={{ fontSize: 48, marginTop: 6 }}>{xp}</div>
          <div style={{ width: "100%", height: 8, background: "var(--dashboard-track)", borderRadius: 4, margin: "14px 0 8px", overflow: "hidden" }}>
            <div style={{ height: "100%", background: "linear-gradient(90deg, #7B35C0, #40C8C8)", width: `${progressPct}%`, transition: "width 0.8s" }} />
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: 12 }}>{nextMilestone - xp} نقطة حتى المستوى التالي</p>
        </section>

        <section className="dashboard-glass">
        {/* Badges */}
        <h2>الشارات</h2>
        <div className="badges-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
          {badges.map((b) =>
            b.earned ? (
              <div key={b.id} data-badge={b.id} data-earned="true" style={{ background: "linear-gradient(160deg, rgba(123,53,192,0.08), rgba(64,200,200,0.05))", border: "1px solid rgba(123,53,192,0.25)", borderRadius: 12, padding: 16, textAlign: "center" }}>
                {b.level ? <BadgeMedallion level={b.level} size={92} style={{ margin: "0 auto" }} /> : <div style={{ fontSize: 32 }}>{b.icon}</div>}
                <div style={{ color: "var(--text-primary)", fontSize: 12, fontWeight: 700, marginTop: 6 }}>{b.name}</div>
                <div style={{ color: "var(--text-secondary)", fontSize: 10.5, lineHeight: 1.5, marginTop: 4 }}>{b.rule}</div>
              </div>
            ) : (
              <div key={b.id} data-badge={b.id} data-earned="false" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 12, padding: 16, textAlign: "center", opacity: b.level ? 1 : 0.45, filter: b.level ? undefined : "grayscale(100%)" }}>
                {b.level ? <BadgeMedallion level={b.level} locked size={92} style={{ margin: "0 auto" }} /> : <div style={{ fontSize: 32 }}>{b.icon}</div>}
                <div style={{ color: "var(--text-primary)", fontSize: 12, fontWeight: 700, marginTop: 6 }}>{b.name}</div>
                <div style={{ color: "var(--text-secondary)", fontSize: 10.5, lineHeight: 1.5, marginTop: 4 }}>{b.rule}</div>
                <div style={{ color: "var(--text-muted)", fontSize: 10, marginTop: 2 }}>{b.level && skipped(b.level) ? JOURNEY_LABEL.skipped : "قيد الإنجاز"}</div>
              </div>
            ),
          )}
        </div>

        </section>

        {/* Certificates */}
        <section className="dashboard-glass">
        <h2>شهاداتي</h2>
        {certificates === 0 && (
          <div style={{ background: "var(--bg-card)", border: "1px dashed var(--border)", borderRadius: 14, padding: 22, textAlign: "center", color: "var(--text-secondary)", marginBottom: 12 }}>
            <div style={{ fontSize: 36 }}>🏆</div>
            <p style={{ marginTop: 8, fontSize: 13 }}>أكمل جميع فصول أي مستوى ثم اجتز الاختبار النهائي لتحصل على شهادتك</p>
          </div>
        )}
        {certLevels.map((l) => (
          <CertificateCard
            key={l}
            level={l}
            userId={userId}
            userName={userName}
            unlocked={certByLevel.has(l)}
            certIdOverride={certByLevel.get(l)?.certificateId}
            examScore={certByLevel.get(l)?.score}
            examTotal={certByLevel.get(l)?.total}
            completed={completedCount(l, completedIds)}
            total={totalChapters(l)}
            lockedHint={
              isLevelComplete(l, completedIds)
                ? "أكملت جميع الفصول — اجتز الاختبار النهائي لفتح الشهادة"
                : skipped(l)
                  ? "بدأت من مستوى أعلى، لذلك لم تدرس هذا المستوى ولا شهادة له"
                  : undefined
            }
            {...(skipped(l) && !isLevelComplete(l, completedIds) ? { lockedLabel: JOURNEY_LABEL.skipped } : {})}
            completedAt={certByLevel.get(l) ? new Date(certByLevel.get(l)!.issuedAt) : completedAt[l]}
          />
        ))}
        </section>
      </main>
    </div>
  );
}
