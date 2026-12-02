import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface StoredBadgeFacts {
  signupRank: number | null;
  examScores: { score: number; total: number }[];
}

/** The caller's own signup position and saved final-exam scores; nothing about other students leaves the server. */
export const getMyBadgeFacts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<StoredBadgeFacts> => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: me }, { data: attempts }] = await Promise.all([
      supabaseAdmin.from("profiles").select("created_at").eq("id", userId).maybeSingle(),
      supabaseAdmin.from("exam_attempts").select("score, total").eq("user_id", userId),
    ]);
    let signupRank: number | null = null;
    if (me?.created_at) {
      const { count, error } = await supabaseAdmin
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .lt("created_at", me.created_at);
      if (!error && count !== null) signupRank = count + 1;
    }
    return {
      signupRank,
      examScores: (attempts ?? []).map((a) => ({ score: a.score, total: a.total })),
    };
  });
