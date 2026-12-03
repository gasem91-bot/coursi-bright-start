import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nextUnfinishedChapter } from "./course-resume";
import { journeyStatus, JOURNEY_LABEL } from "./level-journey";
import { pickStudentOffer } from "./student-offer";
import { SKILL_AXES, skillLessonsNote, computeSkillScores } from "./skill-map";
import { chapterId } from "./certificate";

const ids = (level: "beginner" | "intermediate" | "advanced", n: number[]) => new Set(n.map((i) => chapterId(level, i)));

describe("continue opens the next unfinished chapter", () => {
  test("chapters 01 and 02 done opens chapter 03", () => assert.equal(nextUnfinishedChapter("beginner", 12, ids("beginner", [0, 1])), 2));
  test("no progress opens chapter 01", () => assert.equal(nextUnfinishedChapter("beginner", 12, new Set()), 0));
  test("another level's progress does not count", () => assert.equal(nextUnfinishedChapter("intermediate", 12, ids("beginner", [0, 1])), 0));
  test("all done reports none left", () => assert.equal(nextUnfinishedChapter("beginner", 3, ids("beginner", [0, 1, 2])), -1));
});

describe("level journey wording", () => {
  test("a lower level without a certificate is not shown as completed", () => {
    assert.equal(journeyStatus("beginner", "intermediate", new Set()), "skipped");
    assert.notEqual(JOURNEY_LABEL.skipped, JOURNEY_LABEL.done);
  });
  test("a level is completed only with a saved certificate", () => {
    assert.equal(journeyStatus("beginner", "intermediate", new Set(["beginner"])), "done");
    assert.equal(journeyStatus("intermediate", "intermediate", new Set()), "current");
    assert.equal(journeyStatus("advanced", "intermediate", new Set()), "next");
  });
});

describe("dashboard special offer", () => {
  test("a course student without the tutor sees the tutor at its real price", () => {
    const o = pickStudentOffer({ tier: "course", eligible: true }, false);
    assert.equal(o?.id, "ai-tutor");
    assert.equal(o?.price, "$14");
  });
  test("a student who has the tutor sees Trading from $35 on the web", () => {
    const o = pickStudentOffer({ tier: "course_ai", eligible: false }, false);
    assert.equal(o?.id, "trading");
    assert.equal(o?.price, "$35");
  });
  test("no card when nothing applies or the status is unknown", () => {
    assert.equal(pickStudentOffer({ tier: "course_ai", eligible: false }, true), null);
    assert.equal(pickStudentOffer(null, false), null);
  });
});

describe("skill map labels", () => {
  test("the prompting skill is named in Arabic", () => assert.equal(SKILL_AXES[2], "كتابة الأوامر"));
  test("the note says the counts are lessons across the three levels", () => {
    assert.equal(skillLessonsNote(computeSkillScores(new Set())), "تشمل الخريطة 36 درساً من المستويات الثلاثة (12 درساً في كل مستوى).");
  });
});

describe("lesson text", () => {
  // The lesson font draws a lone «و» like a Latin "g", so tool names are separated with «،».
  test("no lone Arabic «و» sits next to a Latin tool name", () => {
    for (const f of ["course-beginner.ts", "course-intermediate.ts", "course-advanced.ts"]) {
      assert.equal(/(?<![\u0600-\u06FF])و ?[A-Za-z]/.test(readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), false, f);
    }
  });
});

import { chapterListLabel, chaptersDoneAhead, completedChapterIds, levelProgress } from "./chapter-progress";

describe("one completed-chapters source for every page", () => {
  // The owner's account: chapters 01, 02 and 12 are saved as completed.
  const saved = completedChapterIds([
    { chapter_id: "ai-intermediate-01", completed: true },
    { chapter_id: "ai-intermediate-02", completed: true },
    { chapter_id: "ai-intermediate-12", completed: true },
    { chapter_id: "ai-intermediate-05", completed: false },
    { chapter_id: "ai-beginner-01", completed: true },
  ]);
  const p = levelProgress("intermediate", saved);
  test("counts 3 of 12 for the level and ignores other levels and unfinished rows", () => {
    assert.equal(p.completed, 3);
    assert.equal(p.total, 12);
    assert.equal(p.percent, 25);
  });
  test("the next chapter is 03, the first one not completed", () => assert.equal(p.nextIndex, 2));
  test("chapter 12 is named as completed ahead of the next chapter", () => {
    assert.deepEqual(chaptersDoneAhead(p), [11]);
    assert.equal(chapterListLabel(chaptersDoneAhead(p)), "الفصل 12");
  });
  test("chapters done in order have nothing to explain", () =>
    assert.deepEqual(chaptersDoneAhead(levelProgress("beginner", ids("beginner", [0, 1, 2]))), []));
  test("a finished level has no next chapter", () => {
    const all = levelProgress("beginner", ids("beginner", [...Array(12).keys()]));
    assert.equal(all.allDone, true);
    assert.equal(all.nextIndex, -1);
  });
});

describe("sign-up and welcome chapter counts", () => {
  test("every level is described with 12 chapters, never 8 or 10", () => {
    for (const file of ["src/routes/subscribe.tsx", "src/lib/welcome-email.server.ts"]) {
      const text = readFileSync(file, "utf8");
      assert.equal(/(٨|١٠|8|10)\s*فصول/.test(text), false, file);
      assert.equal((text.match(/١٢ فصلاً/g) ?? []).length, 3, file);
    }
  });
});
