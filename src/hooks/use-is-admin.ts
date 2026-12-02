import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const known = new Map<string, boolean>();

/** Only decides whether the «المشرف» link is shown; the database still enforces admin access. */
export function useIsAdmin(userId: string | null | undefined): boolean {
  const [admin, setAdmin] = useState(userId ? known.get(userId) ?? false : false);
  useEffect(() => {
    if (!userId) { setAdmin(false); return; }
    const cached = known.get(userId);
    if (cached !== undefined) { setAdmin(cached); return; }
    let live = true;
    void supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle().then(({ data }) => {
      known.set(userId, !!data);
      if (live) setAdmin(!!data);
    });
    return () => { live = false; };
  }, [userId]);
  return admin;
}
