// Badge rules for /achievements. Every badge is decided from stored records only,
// and its `rule` text states exactly the condition that is checked.
import { isLevelComplete, type Level } from "./certificate";

/** «من الأوائل»: the first N students to join, by signup date. */
export const EARLY_STUDENT_LIMIT = 100;

export interface ExamScore { score: number; total: number }

export interface BadgeFacts {
  completedIds: ReadonlySet<string>;
  streakDays: number;
  certificates: number;
  /** 1-based position by signup date; null when it could not be read. */
  signupRank: number | null;
  /** stored final-exam attempts (the only quiz scores that are saved) */
  examScores: readonly ExamScore[];
}

export interface Badge {
  id: string;
  icon: string;
  name: string;
  rule: string;
  earned: boolean;
  level?: Level;
}

export function isEarlyStudent(signupRank: number | null): boolean {
  return signupRank !== null && signupRank >= 1 && signupRank <= EARLY_STUDENT_LIMIT;
}

export function hasPerfectExam(examScores: readonly ExamScore[]): boolean {
  return examScores.some((a) => a.total > 0 && a.score === a.total);
}

export function buildBadges(f: BadgeFacts): Badge[] {
  const ids = f.completedIds as Set<string>;
  return [
    { id: "beginner_ai", icon: "🌱", name: "مبتدئ AI", rule: "أكمل جميع فصول المستوى المبتدئ", earned: isLevelComplete("beginner", ids), level: "beginner" },
    { id: "intermediate_ai", icon: "📈", name: "متوسط AI", rule: "أكمل جميع فصول المستوى المتوسط", earned: isLevelComplete("intermediate", ids), level: "intermediate" },
    { id: "advanced_ai", icon: "🔥", name: "متقدم AI", rule: "أكمل جميع فصول المستوى المتقدم", earned: isLevelComplete("advanced", ids), level: "advanced" },
    { id: "streak_7", icon: "🔥", name: "٧ أيام متواصلة", rule: "سلسلة تعلّمك الحالية ٧ أيام أو أكثر", earned: f.streakDays >= 7 },
    { id: "streak_30", icon: "⚡", name: "٣٠ يوم متواصل", rule: "سلسلة تعلّمك الحالية ٣٠ يوماً أو أكثر", earned: f.streakDays >= 30 },
    { id: "perfect_quiz", icon: "💯", name: "اختبار مثالي", rule: "أجب عن جميع أسئلة الاختبار النهائي لأي مستوى إجابة صحيحة (١٠٠٪)", earned: hasPerfectExam(f.examScores) },
    { id: "first_cert", icon: "🏆", name: "أول شهادة", rule: "احصل على شهادة مستوى واحد على الأقل", earned: f.certificates > 0 },
    { id: "early_bird", icon: "🐦", name: "من الأوائل", rule: "من أول ١٠٠ طالب انضمّوا إلى كورسي حسب تاريخ التسجيل", earned: isEarlyStudent(f.signupRank) },
  ];
}
