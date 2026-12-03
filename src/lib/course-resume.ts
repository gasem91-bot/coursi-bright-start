// «تابع من حيث توقفت»: the chapter a student should open next.
import { chapterId, type Level } from "./certificate";

/** Index of the first chapter not yet completed, or -1 when every chapter is done. */
export function nextUnfinishedChapter(level: Level, total: number, completedIds: ReadonlySet<string>): number {
  for (let i = 0; i < total; i++) if (!completedIds.has(chapterId(level, i))) return i;
  return -1;
}
