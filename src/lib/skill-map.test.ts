import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CHAPTER_SKILLS, SKILL_AXES, computeSkillScores, hasSkillActivity } from "./skill-map";
import { chapterId, totalChapters, type Level } from "./certificate";

const levels: Level[] = ["beginner", "intermediate", "advanced"];

describe("profile skill map uses real progress only", () => {
  test("a student with no activity gets all zeros and the empty state", () => {
    const scores = computeSkillScores(new Set());
    assert.deepEqual(scores.map((s) => s.pct), [0, 0, 0, 0, 0]);
    assert.equal(hasSkillActivity(scores), false);
  });
  test("every chapter of every level belongs to exactly one skill area", () => {
    for (const l of levels) assert.equal(CHAPTER_SKILLS[l].length, totalChapters(l));
    const totals = computeSkillScores(new Set()).map((s) => s.total);
    assert.equal(totals.reduce((a, b) => a + b, 0), levels.reduce((n, l) => n + totalChapters(l), 0));
    assert.ok(totals.every((t) => t > 0));
  });
  test("each skill is the share of its own chapters the student completed", () => {
    // Beginner chapters 1–3: one concepts chapter and two tools chapters.
    const scores = computeSkillScores(new Set([0, 1, 2].map((i) => chapterId("beginner", i))));
    const by = Object.fromEntries(scores.map((s) => [s.label, s]));
    assert.equal(by[SKILL_AXES[0]]?.done, 1);
    assert.equal(by[SKILL_AXES[1]]?.done, 2);
    assert.equal(by[SKILL_AXES[1]]?.pct, Math.round((2 / (by[SKILL_AXES[1]]?.total ?? 1)) * 100));
    assert.equal(by[SKILL_AXES[2]]?.pct, 0);
    assert.equal(hasSkillActivity(scores), true);
  });
  test("completing everything reaches 100 in every skill, and unknown ids are ignored", () => {
    const all = new Set(levels.flatMap((l) => CHAPTER_SKILLS[l].map((_, i) => chapterId(l, i))));
    assert.deepEqual(computeSkillScores(all).map((s) => s.pct), [100, 100, 100, 100, 100]);
    assert.equal(hasSkillActivity(computeSkillScores(new Set(["ai-beginner-99", "other"]))), false);
  });
  test("the profile page no longer carries fixed per-level numbers", () => {
    const src = readFileSync(new URL("../routes/profile.tsx", import.meta.url), "utf8");
    assert.ok(!/\[\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\]/.test(src));
    assert.ok(src.includes("computeSkillScores"));
  });
});
