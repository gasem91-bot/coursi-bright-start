// Skill map on /profile: every value comes from the student's own completed chapters.
// A chapter only counts as completed after its unit quiz is passed, so each skill
// reflects lessons finished and quizzes passed in that area. No activity = all zero.
import { chapterId, type Level } from "./certificate";

export const SKILL_AXES = ["المفاهيم", "الأدوات", "كتابة الأوامر", "البناء", "الاستراتيجية"] as const;
export type SkillIndex = 0 | 1 | 2 | 3 | 4;

const C = 0, T = 1, P = 2, B = 3, S = 4;

/** Skill area of each chapter, in chapter order (index 0 = chapter 1). */
export const CHAPTER_SKILLS: Record<Level, readonly SkillIndex[]> = {
  // ما هو AI، خريطة الأدوات، ChatGPT، كتابة الطلب، الصور، الصوت، الفيديو، العمل والدراسة، موقعك، الهوية البصرية، الأخلاقيات، مشروعك الأول
  beginner: [C, T, T, P, T, T, T, S, B, B, C, B],
  // النماذج اللغوية، هندسة الطلب، الأتمتة، روبوت محادثة، تحليل البيانات، إنتاج المحتوى، التسويق، اختيار الأداة، مسارات العمل، الإخراج الإبداعي، نموذج العمل، مشروع المستوى
  intermediate: [C, P, B, B, T, P, S, T, B, P, S, B],
  // المعمارية، بناء منتج، الواجهة البرمجية، RAG، الوكلاء، استراتيجية المنتج، التسعير والنمو، البرمجة بالمساعدة، من سكربت إلى منتج، هيكلة العمل، توليد الدخل، التوسّع
  advanced: [C, B, T, C, B, S, S, B, B, S, S, S],
};

export interface SkillScore {
  label: string;
  /** chapters completed in this skill area */
  done: number;
  /** chapters that belong to this skill area */
  total: number;
  /** 0–100, share of the area's chapters completed */
  pct: number;
}

const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];

export function computeSkillScores(completedIds: ReadonlySet<string>): SkillScore[] {
  const done = [0, 0, 0, 0, 0];
  const total = [0, 0, 0, 0, 0];
  for (const level of LEVELS) {
    CHAPTER_SKILLS[level].forEach((skill, i) => {
      total[skill] = (total[skill] ?? 0) + 1;
      if (completedIds.has(chapterId(level, i))) done[skill] = (done[skill] ?? 0) + 1;
    });
  }
  return SKILL_AXES.map((label, i) => {
    const d = done[i] ?? 0;
    const t = total[i] ?? 0;
    return { label, done: d, total: t, pct: t > 0 ? Math.round((d / t) * 100) : 0 };
  });
}

export function hasSkillActivity(scores: readonly SkillScore[]): boolean {
  return scores.some((s) => s.done > 0);
}

/** Explains that the counts are lessons across all three levels, not one level's 12 chapters. */
export function skillLessonsNote(scores: readonly SkillScore[]): string {
  const all = scores.reduce((n, s) => n + s.total, 0);
  return `تشمل الخريطة ${all} درساً من المستويات الثلاثة (${all / LEVELS.length} درساً في كل مستوى).`;
}
