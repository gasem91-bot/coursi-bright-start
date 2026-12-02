import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { EARLY_STUDENT_LIMIT, buildBadges, hasPerfectExam, isEarlyStudent, type BadgeFacts } from "./achievement-badges";
import { chapterId, totalChapters } from "./certificate";

const base: BadgeFacts = { completedIds: new Set(), streakDays: 0, certificates: 0, signupRank: null, examScores: [] };
const earned = (f: Partial<BadgeFacts>) =>
  new Set(buildBadges({ ...base, ...f }).filter((b) => b.earned).map((b) => b.id));

describe("achievement badges follow their stated rules", () => {
  test("«اختبار مثالي» needs a 100% exam, never XP", () => {
    assert.equal(hasPerfectExam([]), false);
    assert.equal(hasPerfectExam([{ score: 14, total: 15 }, { score: 11, total: 15 }]), false);
    assert.equal(hasPerfectExam([{ score: 12, total: 15 }, { score: 15, total: 15 }]), true);
    assert.equal(hasPerfectExam([{ score: 0, total: 0 }]), false);
    assert.equal(earned({ examScores: [{ score: 14, total: 15 }] }).has("perfect_quiz"), false);
    assert.equal(earned({ examScores: [{ score: 15, total: 15 }] }).has("perfect_quiz"), true);
  });
  test("«من الأوائل» is only the first 100 students by signup date", () => {
    assert.equal(EARLY_STUDENT_LIMIT, 100);
    assert.equal(isEarlyStudent(1), true);
    assert.equal(isEarlyStudent(100), true);
    assert.equal(isEarlyStudent(101), false);
    assert.equal(isEarlyStudent(null), false);
    assert.equal(earned({ signupRank: 100 }).has("early_bird"), true);
    assert.equal(earned({ signupRank: 101 }).has("early_bird"), false);
  });
  test("a student with nothing stored earns nothing", () => {
    assert.equal(earned({}).size, 0);
  });
  test("the other badges keep their existing rules", () => {
    const beginner = new Set(Array.from({ length: totalChapters("beginner") }, (_, i) => chapterId("beginner", i)));
    assert.deepEqual([...earned({ completedIds: beginner, streakDays: 7, certificates: 1 })].sort(), ["beginner_ai", "first_cert", "streak_7"]);
    assert.equal(earned({ streakDays: 30 }).has("streak_30"), true);
    assert.equal(earned({ streakDays: 6 }).has("streak_7"), false);
  });
  test("every badge states its rule, and the two fixed rules name their exact condition", () => {
    const badges = buildBadges(base);
    assert.equal(badges.length, 8);
    assert.ok(badges.every((b) => b.rule.trim().length > 0));
    assert.ok(badges.find((b) => b.id === "early_bird")?.rule.includes("١٠٠"));
    assert.ok(badges.find((b) => b.id === "perfect_quiz")?.rule.includes("١٠٠٪"));
  });
});
