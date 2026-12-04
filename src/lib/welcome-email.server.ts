// Branded welcome / purchase-confirmation email — uses the shared كورسي email shell.

import { emailBadge, emailShell } from "./email-shell.server";
import { AI_TUTOR_BOT_LINK } from "./ai-upgrade-email.server";

export const WELCOME_SUBJECT = "مرحباً بك في كورسي! 🎉 كورسك جاهز";

export const LEVEL_NAMES: Record<string, string> = {
  beginner: "أساسيات الذكاء الاصطناعي من الصفر",
  intermediate: "الذكاء الاصطناعي للمحترفين",
  advanced: "إتقان الذكاء الاصطناعي — بناء منتجات وأعمال",
};

export const LEVEL_META: Record<string, string> = {
  beginner: "١٢ فصلاً · ٨ أسابيع",
  intermediate: "١٢ فصلاً · ٨ أسابيع",
  advanced: "١٢ فصلاً · ٨ أسابيع",
};

export const LEVEL_ARABIC: Record<string, string> = {
  beginner: "مبتدئ 🌱",
  intermediate: "متوسط 📈",
  advanced: "متقدم 🔥",
};

export function buildWelcomeHtml(
  level: string,
  tier: string,
  loginLink: string,
  userEmail?: string,
): string {
  const courseName = LEVEL_NAMES[level] || LEVEL_NAMES.beginner;
  const courseMeta = LEVEL_META[level] || LEVEL_META.beginner;
  const levelArabic = LEVEL_ARABIC[level] || LEVEL_ARABIC.beginner;
  const tierText =
    tier === "course_ai"
      ? `<strong>باقة الكورس + مساعد AI</strong> — مساعد ذكي يجاوب على أسئلتك داخل كل درس<br><a href="${AI_TUTOR_BOT_LINK}" style="color:#7FE3E3;font-weight:700;">افتح مساعد كورسي الذكي على تيليجرام ←</a>`
      : "<strong>باقة الكورس</strong> — وصول كامل لجميع فصول مستواك";

  const body = `<div class="hero">
  ${emailBadge(level, `شارة المستوى ${levelArabic}`)}
  <div class="badge">✦ رحلتك المهنية بدأت للتو</div>
  <h1>أهلاً بك في مجتمع<br><span>المتعلمين العرب الطموحين</span></h1>
  <div class="hero-sub">
    <p>لقد اتخذت القرار الأذكى اليوم<br>
    كورسك جاهز، مسارك محدد، وفريق كورسي معك في كل خطوة</p>
  </div>
</div>
<div class="card" dir="rtl">
  <div class="card-label">✦ كورسك المخصص</div>
  <div class="card-name">${courseName}</div>
  <div class="card-level">${levelArabic}</div>
  <div class="card-meta">${courseMeta} · اختبار بعد كل وحدة من ثلاثة فصول · شهادة إتمام</div>
  <div class="tier-box">${tierText}</div>
</div>
<div class="cta">
  <a href="${loginLink}" class="btn">ادخل لكورسك الآن ←</a>
  <p class="cta-note">
    الرابط صالح لمدة ٤٨ ساعة · لا تحتاج كلمة مرور في المرة الأولى<br>
    <span style="color:#B8B8C8;">إذا لم يفتح الرابط، انسخه وضعه في متصفحك</span>
  </p>
  <p class="cta-note" dir="rtl" style="margin-top:14px;line-height:2;">
    <a href="https://ai.portal.coursi.ai/login" style="color:#7FE3E3;font-weight:700;">الذهاب إلى صفحة الدخول ←</a><br>
    <span style="color:#B8B8C8;">بريد الدخول:</span> <strong style="unicode-bidi:plaintext;color:#FFFFFF;">${userEmail ?? "بريدك الإلكتروني المستخدم في الدفع"}</strong><br>
    <a href="https://ai.portal.coursi.ai/login?reset=1${userEmail ? `&email=${encodeURIComponent(userEmail)}` : ""}" style="color:#7FE3E3;">تعيين كلمة مرور ←</a>
  </p>
</div>
<div class="card" dir="rtl" style="direction:rtl;text-align:right;">
  <div class="card-label">✦ بيانات حسابك</div>
  <div style="direction:rtl;text-align:right;line-height:2;color:#D2D2DC;">
    اسم المستخدم (بريد الدخول):<br>
    <strong style="unicode-bidi:plaintext;color:#FFFFFF;">${userEmail ?? "بريدك الإلكتروني المستخدم في الدفع"}</strong>
  </div>
  <div style="direction:rtl;text-align:right;margin-top:12px;line-height:2;color:#B8B8C8;">
    حسابك محمي بكلمة مرور خاصة بك. تقدر تدخل مباشرة بالرابط أعلاه بدون كلمة مرور،
    وإذا رغبت بالدخول بكلمة مرور أو نسيتها، اضغط الزر التالي لتعيين كلمة مرور جديدة
  </div>
  <div style="text-align:center;margin-top:18px;">
    <a href="https://ai.portal.coursi.ai/login?reset=1" class="btn">نسيت كلمة المرور؟ عيّن كلمة مرور ←</a>
  </div>
</div>`;

  return emailShell({
    body,
    footerReason: "تلقّيت هذا البريد لأنك اشتركت في كورسي على coursi.ai",
  });
}
