// One source for "completed chapters": the saved course_progress rows.
// Dashboard, course sidebar, profile, achievements and certificate rows all
// derive their numbers from these helpers so they can never disagree.
import { chapterId, totalChapters, type Level } from "./certificate";
import { nextUnfinishedChapter } from "./course-resume";

export interface ProgressRow { chapter_id: string; completed: boolean | null }

/** Ids of the chapters saved as completed. */
export function completedChapterIds(rows: readonly ProgressRow[] | null | undefined): Set<string> {
  return new Set((rows ?? []).filter((r) => r.completed).map((r) => r.chapter_id));
}

export interface LevelProgress {
  /** chapters of this level saved as completed (never above total) */
  completed: number;
  total: number;
  percent: number;
  /** zero-based numbers of the completed chapters, in course order */
  doneIndexes: number[];
  /** first chapter not completed yet, or -1 when all are done */
  nextIndex: number;
  allDone: boolean;
}

export function levelProgress(level: Level, completedIds: ReadonlySet<string>): LevelProgress {
  const total = totalChapters(level);
  const doneIndexes: number[] = [];
  for (let i = 0; i < total; i++) if (completedIds.has(chapterId(level, i))) doneIndexes.push(i);
  const completed = doneIndexes.length;
  return {
    completed,
    total,
    percent: total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0,
    doneIndexes,
    nextIndex: nextUnfinishedChapter(level, total, completedIds),
    allDone: total > 0 && completed >= total,
  };
}

/**
 * Completed chapters that sit after the first unfinished one (e.g. 01, 02 and 12).
 * They count, but the student should be told which ones they are so the total
 * never looks wrong next to the chapter the course opens on.
 */
export function chaptersDoneAhead(p: LevelProgress): number[] {
  return p.nextIndex < 0 ? [] : p.doneIndexes.filter((i) => i > p.nextIndex);
}

/** «الفصل 12» / «الفصلين 11 و12» / «الفصول 10 و11 و12» */
export function chapterListLabel(indexes: readonly number[]): string {
  const nums = indexes.map((i) => String(i + 1));
  if (nums.length === 0) return "";
  if (nums.length === 1) return `الفصل ${nums[0]}`;
  if (nums.length === 2) return `الفصلين ${nums[0]} و${nums[1]}`;
  return `الفصول ${nums.join(" و")}`;
}
