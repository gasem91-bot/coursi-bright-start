import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/contexts/ProfileContext";
import { avatarInitial, resolveAvatar } from "@/lib/avatar";
import { AVATAR_IDS, AvatarSvg } from "@/lib/avatars";

const signed = new Map<string, string>();

/** Signed link to the learner's own private photo (the storage folder is private). */
function useUploadedAvatarUrl(path: string | null) {
  const [url, setUrl] = useState<string | null>(path ? signed.get(path) ?? null : null);
  useEffect(() => {
    if (!path) { setUrl(null); return; }
    const cached = signed.get(path);
    if (cached) { setUrl(cached); return; }
    setUrl(null);
    let live = true;
    void supabase.storage.from("avatars").createSignedUrl(path, 60 * 60 * 12).then(({ data }) => {
      if (!live || !data?.signedUrl) return;
      signed.set(path, data.signedUrl);
      setUrl(data.signedUrl);
    });
    return () => { live = false; };
  }, [path]);
  return url;
}

export function learnerDisplayName(profile: { display_name?: string | null; email?: string | null } | null | undefined, fallbackEmail = "") {
  return profile?.display_name?.trim() || (profile?.email || fallbackEmail || "").split("@")[0] || "";
}

/** One avatar for every placement: uploaded photo, chosen picture, or the first-letter circle. */
export function UserAvatar({ size, name, className }: { size: number; name?: string | null; className?: string }) {
  const { profile, userId } = useProfile();
  const resolved = resolveAvatar(profile, userId, AVATAR_IDS);
  const url = useUploadedAvatarUrl(resolved.kind === "upload" ? resolved.path : null);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);
  const style = { width: size, height: size, borderRadius: "50%", overflow: "hidden", flexShrink: 0, display: "inline-grid", placeItems: "center" } as const;
  if (resolved.kind === "preset") {
    return <span className={className} style={style} data-testid="user-avatar" data-avatar="preset"><AvatarSvg id={resolved.id} size={size} title="" /></span>;
  }
  if (resolved.kind === "upload" && url && !failed) {
    return <span className={className} style={style} data-testid="user-avatar" data-avatar="upload"><img src={url} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: "cover" }} onError={() => setFailed(true)} /></span>;
  }
  return (
    <span className={className} data-testid="user-avatar" data-avatar="initial" style={{ ...style, background: "linear-gradient(135deg, #7B35C0, #40C8C8)", color: "#fff", fontWeight: 700, fontSize: Math.round(size * 0.42), fontFamily: "Cairo, sans-serif", lineHeight: 1 }}>
      {avatarInitial(name ?? learnerDisplayName(profile))}
    </span>
  );
}
