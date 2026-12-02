import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nextLearningStreak, savedLearningStreak } from "./learning-streak";

const now = new Date("2026-12-02T16:59:00Z");

describe("shared saved learning streak", () => {
  test("reads the saved count, and zero when nothing is saved", () => {
    assert.equal(savedLearningStreak({ streak_days: 4, last_active_date: "2026-12-02" }), 4);
    assert.equal(savedLearningStreak(null), 0);
  });
  test("a second visit on the same day changes nothing", () => {
    assert.equal(nextLearningStreak({ streak_days: 1, last_active_date: "2026-12-02" }, now), null);
  });
  test("a visit the day after adds exactly one", () => {
    assert.deepEqual(nextLearningStreak({ streak_days: 4, last_active_date: "2026-12-01" }, now), { streak_days: 5, last_active_date: "2026-12-02" });
  });
  test("a first visit or a missed day starts at one", () => {
    assert.equal(nextLearningStreak({ streak_days: 9, last_active_date: "2026-11-30" }, now)?.streak_days, 1);
    assert.equal(nextLearningStreak({ streak_days: 0, last_active_date: null }, now)?.streak_days, 1);
  });
  test("dashboard, profile and achievements all show the one shared streak", () => {
    for (const page of ["dashboard", "profile", "achievements"]) {
      const source = readFileSync(new URL(`../routes/${page}.tsx`, import.meta.url), "utf8");
      assert.match(source, /\bstreakDays\b[^;]*=\s*useProfile\(\)/, `${page} reads streakDays from the shared profile`);
      assert.doesNotMatch(source, /streak_days/, `${page} must not read its own streak value`);
    }
    const context = readFileSync(new URL("../contexts/ProfileContext.tsx", import.meta.url), "utf8");
    assert.match(context, /streakDays: savedLearningStreak\(profile\)/);
  });
});
