import { levelProgress } from "@/lib/chapter-progress";
import { fetchChapterProgress } from "@/lib/chapter-progress-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/contexts/ProfileContext";
import { BadgeMedallion } from "@/components/badge-medallion";
import { getMyCertificates, type EarnedCertificate } from "@/lib/exam.functions";
import { LEVEL_LABEL } from "@/lib/certificate";
import { ReferralSection } from "@/components/referral-section";
import { FriendsList } from "@/components/friends-list";
import PortalHeader from "@/components/portal-nav";
import { UserAvatar } from "@/components/user-avatar";
import { AvatarPicker } from "@/components/avatar-picker";
import { SKILL_AXES, computeSkillScores, hasSkillActivity, skillLessonsNote } from "@/lib/skill-map";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
  head: () => ({ meta: [
    { title: "حسابي ومحفظتي — كورسي للذكاء الاصطناعي" },
    { name: "description", content: "حساب المتعلّم وشهاداته ودعوات الأصدقاء ومحفظة أكواد الخصم في كورسي للذكاء الاصطناعي." },
    { property: "og:title", content: "حسابي ومحفظتي — كورسي للذكاء الاصطناعي" },
    { property: "og:description", content: "حساب المتعلّم وشهاداته ودعواته وأكواد الخصم في كورسي." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

type Level = "beginner" | "intermediate" | "advanced";
type Tier = "course" | "course_ai";

interface Profile {
  id: string;
  email: string | null;
  level: Level;
  display_name: string | null;
  country_name: string | null;
  country_flag: string | null;
  created_at: string;
}
interface Subscription { tier: Tier; status: string }

const font = "Cairo, 'Noto Sans Arabic', sans-serif";

const levelBadge = (level: Level) => {
  if (level === "beginner") return { label: "🌱 مستوى المبتدئ", bg: "var(--accent-green-soft)", border: "var(--accent-green-border)", color: "var(--accent-green-text)" };
  if (level === "intermediate") return { label: "📈 مستوى المتوسط", bg: "var(--accent-cyan-soft)", border: "var(--accent-cyan-border)", color: "var(--accent-cyan-text)" };
  return { label: "🔥 مستوى المتقدم", bg: "var(--accent-purple-soft)", border: "var(--accent-purple-border)", color: "var(--accent-purple-text)" };
};

const arabicMonth = (d: Date) => {
  const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  return `${months[d.getMonth()]} ${d.getFullYear()}`;
};

function RadarChart({ scores }: { scores: number[] }) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const r = 100;
  const n = scores.length;
  const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const point = (i: number, value: number) => {
    const rr = (value / 100) * r;
    return [cx + rr * Math.cos(angle(i)), cy + rr * Math.sin(angle(i))];
  };
  const dataPath = scores.map((v, i) => point(i, v)).map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ") + " Z";
  const rings = [0.2, 0.4, 0.6, 0.8, 1];

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" style={{ maxWidth: 320, display: "block", margin: "0 auto" }}>
      {rings.map((rr, i) => {
        const pts = Array.from({ length: n }, (_, j) => point(j, rr * 100).join(",")).join(" ");
        return <polygon key={i} points={pts} fill="none" stroke="var(--border)" strokeWidth="1" opacity={0.6} />;
      })}
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = point(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border)" strokeWidth="1" opacity={0.5} />;
      })}
      <defs>
        <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7B35C0" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#40C8C8" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <path d={dataPath} fill="url(#radarFill)" stroke="#7B35C0" strokeWidth="2" />
      {scores.map((v, i) => {
        const [x, y] = point(i, v);
        return <circle key={i} cx={x} cy={y} r={3.5} fill="#40C8C8" stroke="#fff" strokeWidth="1" />;
      })}
      {SKILL_AXES.map((label, i) => {
        const [x, y] = point(i, 122);
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="11" fill="var(--text-secondary)" fontFamily={font}>
            {label}
          </text>
        );
      })}
    </svg>
  );
}

function ProfilePage() {
  const navigate = useNavigate();
  const { profile, streakDays } = useProfile();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [certs, setCerts] = useState<EarnedCertificate[]>([]);
  const [userEmail, setUserEmail] = useState("");
  const loadCerts = useServerFn(getMyCertificates);

  useEffect(() => {
    const run = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate({ to: "/login" });
        return;
      }
      setUserEmail(session.user.email ?? "");
      const userId = session.user.id;
      const [{ data: s }, saved] = await Promise.all([
        supabase.from("subscriptions").select("*").eq("user_id", userId).eq("status", "active").maybeSingle(),
        fetchChapterProgress(userId),
      ]);
      setSubscription(s as Subscription | null);
      setCompletedIds(saved.completedIds);
      try {
        setCerts(await loadCerts());
      } catch {
        /* certificates are optional here */
      }
      setLoading(false);
    };
    run();
  }, [navigate]);

  // Same saved-progress source and current-level count as the dashboard.
  const chapterProgress = levelProgress(profile?.level ?? "beginner", completedIds);
  const completedChapters = chapterProgress.completed;
  const skills = useMemo(() => computeSkillScores(completedIds), [completedIds]);
  const skillsStarted = hasSkillActivity(skills);
  const xp = (profile as { xp_points?: number } | null)?.xp_points ?? 0;
  const certificates = certs.map((c) => ({
    name: `شهادة ${LEVEL_LABEL[c.level]}`,
    date: new Date(c.issuedAt).toLocaleDateString("ar-EG-u-nu-latn", { year: "numeric", month: "long", day: "numeric" }),
    level: c.level,
  }));

  const displayName = profile?.display_name?.trim() || (profile?.email || userEmail).split("@")[0];
  const memberSince = profile?.created_at ? arabicMonth(new Date(profile.created_at)) : "";

  const lb = useMemo(() => (profile ? levelBadge(profile.level) : null), [profile]);
  const enrolledLevels = useMemo(() => {
    const levels = new Set<Level>();
    if (profile?.level) levels.add(profile.level);
    completedIds.forEach((id) => {
      if (id.startsWith("ai-beginner-")) levels.add("beginner");
      if (id.startsWith("ai-intermediate-")) levels.add("intermediate");
      if (id.startsWith("ai-advanced-")) levels.add("advanced");
    });
    return (["beginner", "intermediate", "advanced"] as Level[]).filter((level) => levels.has(level));
  }, [profile?.level, completedIds]);
  const tierBadge = subscription?.tier === "course_ai"
    ? { label: "باقة الكورس + مساعد AI", bg: "linear-gradient(135deg, var(--accent-purple-soft), var(--accent-cyan-soft))", border: "var(--accent-purple-border)", color: "var(--accent-cyan-text)" }
    : { label: "باقة الكورس", bg: "var(--bg-card)", border: "var(--border)", color: "var(--text-secondary)" };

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

  const stats = [
    { icon: "🔥", value: String(streakDays), label: "أيام / سلسلة التعلّم" },
    { icon: "⭐", value: String(xp), label: "نقطة / مجموع XP" },
    { icon: "📚", value: `${completedChapters} من ${chapterProgress.total}`, label: "فصل مكتمل / في مستواك" },
    { icon: "🏅", value: String(certificates.length), label: "شهادة / مكتسبة" },
  ];

  return (
    <div className="ai-dashboard" dir="rtl" style={{ fontFamily: font }}>
      <PortalHeader />

      <main className="ai-page-main">
        {/* Profile Card */}
        <section className="dashboard-glass profile-avatar-card">
          <UserAvatar size={112} name={displayName} />
          <button type="button" className="profile-change-photo" onClick={() => setPickerOpen(true)}>تغيير الصورة</button>
          <AvatarPicker open={pickerOpen} onOpenChange={setPickerOpen} />
          <h1 style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 20 }}>{displayName}</h1>
          <div className="profile-medallions" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 6, marginTop: 10 }}>
            {enrolledLevels.map((enrolledLevel) => (
              <BadgeMedallion key={enrolledLevel} level={enrolledLevel} size={58} />
            ))}
          </div>
          {(profile?.country_name || profile?.country_flag) && (
            <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 4 }}>
              {profile?.country_flag ?? ""} {profile?.country_name ?? ""}
            </p>
          )}
          <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            {lb && (
              <span style={{ background: lb.bg, border: `1px solid ${lb.border}`, color: lb.color, fontSize: 12, padding: "5px 12px", borderRadius: 999, fontWeight: 600 }}>{lb.label}</span>
            )}
            <span style={{ background: tierBadge.bg, border: `1px solid ${tierBadge.border}`, color: tierBadge.color, fontSize: 12, padding: "5px 12px", borderRadius: 999, fontWeight: 600 }}>{tierBadge.label}</span>
          </div>
          {memberSince && <p style={{ color: "var(--text-secondary)", fontSize: 12, marginTop: 14 }}>عضو منذ {memberSince}</p>}
        </section>

        {/* Stats 2x2 */}
        <section className="profile-stats">
          {stats.map((s) => (
            <div key={s.label} className="dashboard-glass">
              <div style={{ fontSize: 22, marginBottom: 4 }}>{s.icon}</div>
              <div style={{ color: "var(--text-primary)", fontWeight: 800, fontSize: 22 }}>{s.value}</div>
              <div style={{ color: "var(--text-secondary)", fontSize: 11, marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </section>

        {/* Skill Radar */}
        <section className="dashboard-glass">
          <h2 style={{ textAlign: "center" }}>خريطة مهاراتك</h2>
          <RadarChart scores={skills.map((sk) => sk.pct)} />
          <ul data-testid="skill-map-list" style={{ listStyle: "none", padding: 0, margin: "12px 0 0", display: "grid", gap: 6 }}>
            {skills.map((sk) => (
              <li key={sk.label} style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 13, color: "var(--text-secondary)" }}>
                <span>{sk.label}</span>
                <span style={{ color: "var(--text-primary)", fontWeight: 700 }}><bdi>{sk.pct}%</bdi> · الدروس: <bdi>{sk.done}</bdi> من <bdi>{sk.total}</bdi></span>
              </li>
            ))}
          </ul>
          <p data-testid="skill-map-note" style={{ color: "var(--text-muted)", fontSize: 12, textAlign: "center", marginTop: 12 }}>{skillLessonsNote(skills)}</p>
          {skillsStarted ? (
            <p style={{ color: "var(--text-muted)", fontSize: 12, textAlign: "center", marginTop: 4 }}>
              تُحسب كل مهارة من الدروس التي أتممتها واجتزت اختبار وحدتها.
            </p>
          ) : (
            <p data-testid="skill-map-empty" style={{ color: "var(--text-secondary)", fontSize: 13, textAlign: "center", marginTop: 12 }}>
              لا توجد بيانات بعد — <Link to="/course/ai" style={{ color: "var(--accent-purple-text)", fontWeight: 700 }}>ابدأ الكورس</Link> لتظهر مهاراتك هنا.
            </p>
          )}
        </section>

        {/* Certificates */}
        <section className="dashboard-glass">
          <h2>شهاداتي</h2>
          {certificates.length === 0 ? (
            <div style={{ background: "var(--bg-card)", border: "1px dashed var(--border)", borderRadius: 14, padding: "22px 18px", textAlign: "center", color: "var(--text-secondary)", fontSize: 13 }}>
              أكمل أول مستوى لتحصل على شهادتك
            </div>
          ) : (
            certificates.map((c) => (
              <div key={c.level} style={{ background: "linear-gradient(135deg, rgba(251,191,36,0.06), rgba(123,53,192,0.04))", border: "1px solid rgba(251,191,36,0.2)", borderRadius: 14, padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 24 }}>🏆</span>
                  <div>
                    <div style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 14 }}>{c.name}</div>
                    <div style={{ color: "var(--text-secondary)", fontSize: 11, marginTop: 2 }}>{c.date}</div>
                  </div>
                </div>
                <button
                  onClick={() => navigate({ to: "/achievements" })}
                  style={{ background: "transparent", border: "1px solid", borderImage: "linear-gradient(135deg, #7B35C0, #40C8C8) 1", color: "var(--text-primary)", fontSize: 12, padding: "6px 14px", borderRadius: 999, cursor: "pointer", fontFamily: font, fontWeight: 600 }}
                >
                  عرض الشهادة
                </button>
              </div>
            ))
          )}
        </section>

        <section className="dashboard-glass"><FriendsList /><ReferralSection /></section>

        <section className="dashboard-glass profile-danger">
          <h2>منطقة الخطر</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: 12, marginBottom: 12 }}>حذف حسابك وجميع بياناتك نهائياً.</p>
          <button type="button" onClick={() => navigate({ to: "/account/delete" })}>حذف الحساب</button>
        </section>
      </main>
    </div>
  );
}
