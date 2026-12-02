import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { nextLearningStreak } from "@/lib/learning-streak";

/**
 * Saves the learning streak once per day the learner visits the portal,
 * then calls onSaved so every page re-reads the one saved value.
 */
export function useStreak(userId: string | undefined | null, onSaved?: () => void) {
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    (async () => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("streak_days, last_active_date")
        .eq("id", userId)
        .maybeSingle();
      if (cancelled || !profile) return;

      const next = nextLearningStreak(profile);
      if (!next) return;

      const { error } = await supabase.from("profiles").update(next).eq("id", userId);
      if (!error && !cancelled) onSaved?.();
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);
}
