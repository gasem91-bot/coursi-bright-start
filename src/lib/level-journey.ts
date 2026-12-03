// Level journey wording shared by the dashboard and «إنجازاتي».
// A level is "done" only with a saved certificate. A lower level without one was
// never studied here (the student started at a higher level), so it is "skipped".
// No placement-test result is stored, so the wording does not claim one.
import type { Level } from "./certificate";

export type JourneyStatus = "done" | "current" | "skipped" | "next";
const ORDER: Level[] = ["beginner", "intermediate", "advanced"];

export const JOURNEY_LABEL: Record<JourneyStatus, string> = {
  done: "أتممته ✓",
  current: "مستواك الحالي",
  skipped: "بدأت من مستوى أعلى",
  next: "المستوى التالي",
};

export function journeyStatus(level: Level, current: Level, certified: ReadonlySet<string>): JourneyStatus {
  if (certified.has(level)) return "done";
  if (level === current) return "current";
  return ORDER.indexOf(level) < ORDER.indexOf(current) ? "skipped" : "next";
}
