import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ArrowLeft, Award, Bell, BookOpen, Bot, Check, ChevronsUp, Flame, GraduationCap, LockKeyhole, Star, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { COURSE_CONTENT } from "@/lib/course-content";
import { useProfile } from "@/contexts/ProfileContext";
import PortalHeader from "@/components/portal-nav";
import { useNativePaywall } from "@/hooks/use-native-paywall";
import { BadgeMedallion } from "@/components/badge-medallion";
import { TradingCard } from "@/components/trading-entry";
import { UserAvatar, learnerDisplayName } from "@/components/user-avatar";
import { DashboardSkeleton } from "@/components/dashboard-skeleton";
import { dashboardCountry } from "@/lib/dashboard-account";
import { prioritizeDashboardAlerts } from "@/lib/dashboard-alerts";
import { getMyCertificates, type EarnedCertificate } from "@/lib/exam.functions";
import { LEVEL_LABEL, completedCount, isLevelComplete, totalChapters } from "@/lib/certificate";
import { nextUnfinishedChapter } from "@/lib/course-resume";
import { JOURNEY_LABEL, journeyStatus } from "@/lib/level-journey";
import { pickStudentOffer } from "@/lib/student-offer";
import { getUpgradeStatus, type UpgradeStatus } from "@/lib/upgrade.functions";
import { useIsNative } from "@/lib/native";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
  head: () => ({
    meta: [
      { title: "لوحة التحكم — كورسي للذكاء الاصطناعي" },
      { name: "description", content: "تابع تقدّمك في كورس الذكاء الاصطناعي، سلسلة تعلّمك ونقاطك وشهاداتك في كورسي." },
      { property: "og:title", content: "لوحة التحكم — كورسي للذكاء الاصطناعي" },
      { property: "og:description", content: "تابع تقدّمك في كورس الذكاء الاصطناعي وشهاداتك في كورسي." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

type Level = "beginner" | "intermediate" | "advanced";
type Tier = "course" | "course_ai";

interface Subscription { tier: Tier; status: string }
interface Progress { chapter_id: string; completed: boolean }

const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];
const LEVEL_NAME: Record<Level, string> = { beginner: "المبتدئ", intermediate: "المتوسط", advanced: "المتقدم" };
const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const memberSinceLabel = (iso: string | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

function DashboardPage() {
  const navigate = useNavigate();
  useNativePaywall();
  const { profile, streakDays, loading: profileLoading } = useProfile();
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [certs, setCerts] = useState<EarnedCertificate[]>([]);
  const [userEmail, setUserEmail] = useState("");
  const [notFound, setNotFound] = useState(false);
  const loadCerts = useServerFn(getMyCertificates);
  const loadUpgradeStatus = useServerFn(getUpgradeStatus);
  const [upgradeStatus, setUpgradeStatus] = useState<UpgradeStatus | null>(null);
  const native = useIsNative();

  useEffect(() => {
    const run = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate({ to: "/login" });
        return;
      }
      setUserEmail(session.user.email ?? "");
      const userId = session.user.id;
      const [{ data: s }, { data: pr }] = await Promise.all([
        supabase.from("subscriptions").select("*").eq("user_id", userId).eq("status", "active").maybeSingle(),
        supabase.from("course_progress").select("*").eq("user_id", userId),
      ]);
      setSubscription(s as Subscription | null);
      setProgress((pr as Progress[]) || []);
      try {
        setCerts(await loadCerts());
      } catch {
        /* certificates are optional here */
      }
      try {
        setUpgradeStatus(await loadUpgradeStatus());
      } catch {
        /* without the status the offer card stays hidden */
      }
      setLoading(false);
    };
    run();
  }, [navigate, loadCerts, loadUpgradeStatus]);

  useEffect(() => {
    if (!profileLoading && !profile && !loading) setNotFound(true);
  }, [profileLoading, profile, loading]);

  if (loading || profileLoading || (!profile && !notFound)) return <DashboardSkeleton />;

  if (notFound || !profile) {
    return (
      <div className="ai-dashboard" dir="rtl" style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div className="dashboard-glass" style={{ maxWidth: 480, textAlign: "center", color: "var(--text-primary)" }}>
          لم يتم العثور على بياناتك. تواصل مع الدعم على support@coursi.ai
        </div>
      </div>
    );
  }

  const level = profile.level;
  const course = COURSE_CONTENT[level];
  const levelTotal = totalChapters(level);
  const completedIds = new Set(progress.filter((p) => p.completed).map((p) => p.chapter_id));
  const completedChapters = Math.min(levelTotal, completedCount(level, completedIds));
  const percentage = levelTotal > 0 ? Math.min(100, Math.round((completedChapters / levelTotal) * 100)) : 0;
  const nextIndex = nextUnfinishedChapter(level, levelTotal, completedIds);
  const nextTitle = nextIndex >= 0 ? course.chapters[nextIndex]?.title : undefined;

  const hasTutor = subscription?.tier === "course_ai";
  const packageLabel = subscription ? (hasTutor ? "باقة الكورس + مساعد AI" : "باقة الكورس") : "";
  const savedName = profile.display_name?.trim() || "";
  const name = learnerDisplayName(profile, userEmail) || "طالب كورسي";
  const email = profile.email || userEmail;
  const country = dashboardCountry(profile);
  const memberSince = memberSinceLabel(profile.created_at);
  const earned = new Set(certs.map((c) => c.level));
  const offer = pickStudentOffer(upgradeStatus, native);
  const openAccount = (section: string) => window.dispatchEvent(new CustomEvent("cours:open-account", { detail: { section } }));

  // Alerts come only from things that really happened on this account.
  const alerts = prioritizeDashboardAlerts(
    LEVELS.filter((l) => earned.has(l)).map((l) => ({
      title: `أتممت ${LEVEL_LABEL[l]}`, text: "شهادتك جاهزة في «إنجازاتي»", icon: GraduationCap, action: () => navigate({ to: "/achievements" }),
    })),
    [
      ...(!savedName ? [{ title: "أضف اسمك للشهادة", text: "اكتب اسمك كما تحب أن يظهر على شهادتك", icon: UserRound, action: () => openAccount("name") }] : []),
      ...(isLevelComplete(level, completedIds) && !earned.has(level)
        ? [{ title: "أكملت جميع الفصول", text: "اجتز الاختبار النهائي لتحصل على شهادتك", icon: Award, action: () => navigate({ to: "/course/ai" }) }] : []),
      ...(nextIndex >= 0 && completedChapters > 0
        ? [{ title: `الفصل ${nextIndex + 1} بانتظارك`, text: nextTitle ?? course.name, icon: BookOpen, action: () => navigate({ to: "/course/ai" }) }] : []),
    ],
  );

  const kpis = [
    { icon: Flame, value: streakDays, unit: "يوم", label: "سلسلة التعلّم", gold: true },
    { icon: Star, value: profile.xp_points ?? 0, unit: "XP", label: "نقاط الخبرة", gold: true },
    { icon: BookOpen, value: completedChapters, unit: `من ${levelTotal}`, label: "الفصول المكتملة", gold: false },
    { icon: Award, value: certs.length, unit: "شهادة", label: "الشهادات", gold: false },
  ];

  return (
    <div className="ai-dashboard" dir="rtl">
      <PortalHeader />
      <main className="dashboard-grid">
        <section className="dashboard-glass dashboard-welcome" aria-labelledby="welcome-title">
          <div className="dashboard-welcome-top">
            <div className="min-w-0">
              <p className="dashboard-eyebrow">أهلاً بك من جديد</p>
              <h1 id="welcome-title">مرحباً {name}</h1>
              <p className="dashboard-subtitle">واصل رحلتك — كل فصل يقرّبك من شهادتك.</p>
            </div>
            <Link to="/profile" className="dashboard-welcome-account" aria-label="حسابي">
              <UserAvatar size={64} name={name} />
              <span>حسابي</span>
            </Link>
          </div>
          <div className="dashboard-pills">
            <span className="dashboard-pill"><GraduationCap size={16} />{LEVEL_LABEL[level]}</span>
            {packageLabel && <span className="dashboard-pill dashboard-pill-gold">{packageLabel}</span>}
          </div>
        </section>

        <section className="dashboard-glass dashboard-progress" aria-label="تقدّمك في الكورس">
          <div className="dashboard-ring" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label="تقدّم الكورس">
            <svg viewBox="0 0 160 160" aria-hidden="true">
              <defs><linearGradient id="dashboard-progress-gradient" x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--dashboard-violet)" /><stop offset="0.6" stopColor="var(--dashboard-orchid)" /><stop offset="1" stopColor="var(--dashboard-cyan)" /></linearGradient></defs>
              <circle cx="80" cy="80" r="67" className="dashboard-ring-track" />
              <circle cx="80" cy="80" r="67" className="dashboard-ring-value" pathLength="100" strokeDasharray={`${percentage} 100`} />
            </svg>
            <strong><span>{percentage}</span>{" "}<small>%</small></strong>
          </div>
          <div>
            <h2>تقدّمك في الكورس</h2>
            <p>{completedChapters === 0 ? "ابدأ كورسك الآن وتتبّع تقدّمك هنا" : `${completedChapters} من ${levelTotal} فصل مكتمل`}</p>
          </div>
        </section>

        <div className="dashboard-kpis">
          {kpis.map((tile) => (
            <div className={`dashboard-glass dashboard-kpi ${tile.gold ? "dashboard-kpi-gold" : ""}`} key={tile.label} data-kpi={tile.label}>
              <span className="dashboard-icon-square"><tile.icon size={23} /></span>
              <div className="min-w-0">
                <div className="dashboard-kpi-value"><span>{tile.value}</span>{" "}<small dir={tile.unit === "XP" ? "ltr" : undefined}>{tile.unit}</small></div>
                <p>{tile.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="dashboard-full"><TradingCard /></div>

        <section className="dashboard-glass dashboard-course" aria-labelledby="current-course-title">
          {course.coverImage && <div className="dashboard-cover"><img src={course.coverImage} alt="" loading="lazy" /></div>}
          <div className="dashboard-course-body">
            <div className="dashboard-course-info">
              <BadgeMedallion level={level} size={72} />
              <div className="min-w-0">
                <p className="dashboard-eyebrow">كورسك الحالي</p>
                <h2 id="current-course-title">{course.name}</h2>
                <p className="dashboard-subtitle">{course.meta}</p>
                {nextTitle && <p className="dashboard-next-chapter">الفصل التالي: {nextTitle}</p>}
              </div>
            </div>
            <div className="dashboard-course-actions">
              <button type="button" className="dashboard-action dashboard-continue" onClick={() => { window.location.href = "/course/ai"; }}>
                {completedChapters === 0 ? "ابدأ الكورس ←" : "تابع من حيث توقفت ←"}
              </button>
              {earned.has(level) && (
                <button type="button" className="dashboard-secondary-action" onClick={() => navigate({ to: "/achievements" })}><GraduationCap size={18} />حمّل شهادتك</button>
              )}
            </div>
            <div className="dashboard-course-track"><div style={{ width: `${percentage}%` }} /></div>
          </div>
        </section>

        <section className={`dashboard-glass dashboard-tutor ${!hasTutor ? "dashboard-locked" : ""}`} aria-labelledby="tutor-title">
          <div className="dashboard-card-heading">
            <h2 id="tutor-title"><Bot size={22} />مساعد AI</h2>
            {hasTutor ? <span className="dashboard-online">ضمن باقتك</span> : <LockKeyhole size={19} aria-label="مقفل" />}
          </div>
          <p className="dashboard-subtitle" style={{ marginBottom: 12 }}>
            {hasTutor ? "مساعدك الذكي جاهز داخل صفحة الكورس للإجابة عن أسئلتك." : "أضف مساعد AI ليجيب عن أسئلتك ويشرح مفاهيم الكورس."}
          </p>
          <ul className="dashboard-tutor-points">
            {["يشرح أي فكرة من الفصل بطريقة أبسط", "يجيب عن أسئلتك أثناء الدراسة", "متاح داخل صفحة الكورس"].map((text) => <li key={text}><Check size={16} />{text}</li>)}
          </ul>
          {hasTutor
            ? <button type="button" className="dashboard-action w-full" onClick={() => { window.location.href = "/course/ai"; }}><Bot size={18} />اسأل مساعدك</button>
            : <button type="button" className="dashboard-action w-full" onClick={() => navigate({ to: "/offers" })}><LockKeyhole size={16} />اعرض الترقية ←</button>}
        </section>

        <section className="dashboard-glass dashboard-journey" aria-labelledby="journey-title">
          <h2 id="journey-title">رحلتك لا تنتهي هنا</h2>
          <div className="dashboard-levels">
            {LEVELS.map((l) => {
              const status = journeyStatus(l, level, earned);
              const done = status === "done";
              const current = l === level;
              return (
                <div key={l} data-level={l} data-status={status} className={`dashboard-level ${current ? "dashboard-level-current" : ""} ${done ? "dashboard-level-done" : ""} ${!done && !current ? "dashboard-level-locked" : ""}`}>
                  <span className="dashboard-level-icon">{done ? <Check size={22} /> : current ? <BookOpen size={22} /> : status === "skipped" ? <ChevronsUp size={22} /> : <LockKeyhole size={20} />}</span>
                  <div>
                    <h3>{LEVEL_NAME[l]}</h3>
                    <p>{JOURNEY_LABEL[status]}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="dashboard-glass dashboard-account dashboard-account-card" aria-labelledby="account-title">
          <div className="dashboard-account-heading">
            <h2 id="account-title"><UserRound size={20} />معلومات حسابي</h2>
            <Link to="/profile" className="dashboard-secondary-action" style={{ textDecoration: "none" }}>تعديل ←</Link>
          </div>
          <dl>
            <div><dt>الاسم</dt><dd>{name}</dd></div>
            <div><dt>البريد الإلكتروني</dt><dd><bdi>{email}</bdi></dd></div>
            {packageLabel && <div><dt>الباقة</dt><dd>{packageLabel}</dd></div>}
            {memberSince && <div><dt>عضو منذ</dt><dd>{memberSince}</dd></div>}
            {country.known && <div><dt>الدولة</dt><dd>{country.flag} {country.name}</dd></div>}
          </dl>
        </section>

        {alerts.length > 0 && (
          <section className={`dashboard-glass dashboard-alerts ${offer ? "" : "dashboard-full"}`} aria-labelledby="alerts-title">
            <h2 id="alerts-title"><Bell size={20} />التنبيهات</h2>
            <div className="dashboard-alert-list">
              {alerts.map((alert) => (
                <button type="button" key={alert.title} className="dashboard-alert" onClick={alert.action}>
                  <span className="dashboard-alert-icon"><alert.icon size={19} /></span>
                  <span className="min-w-0"><strong>{alert.title}</strong><small>{alert.text}</small></span>
                  <ArrowLeft size={16} />
                </button>
              ))}
            </div>
          </section>
        )}

        {offer && (
          <section data-offer-id={offer.id} className={`dashboard-glass dashboard-offer ${alerts.length === 0 ? "dashboard-full" : ""}`} onClick={() => navigate({ to: "/offers" })} aria-labelledby="offer-title">
            <p className="dashboard-eyebrow">🎁 عرض خاص لك</p>
            <h2 id="offer-title">{offer.title}</h2>
            <p className="dashboard-subtitle">{offer.line}</p>
            <p className="dashboard-offer-price"><small>{offer.priceLabel}</small>{" "}<bdi>{offer.price}</bdi></p>
            <button type="button" className="dashboard-action">عرض الآن ←</button>
          </section>
        )}
      </main>
    </div>
  );
}
