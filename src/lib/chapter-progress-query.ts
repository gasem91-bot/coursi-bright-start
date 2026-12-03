// Reads the signed-in student's saved chapter progress (owner-only by RLS).
import { supabase } from "@/integrations/supabase/client";
import { completedChapterIds } from "./chapter-progress";

export interface SavedProgressRow { chapter_id: string; completed: boolean | null; updated_at: string }

export async function fetchChapterProgress(userId: string): Promise<{ rows: SavedProgressRow[]; completedIds: Set<string> }> {
  const { data } = await supabase
    .from("course_progress")
    .select("chapter_id, completed, updated_at")
    .eq("user_id", userId);
  const rows = (data ?? []) as SavedProgressRow[];
  return { rows, completedIds: completedChapterIds(rows) };
}
