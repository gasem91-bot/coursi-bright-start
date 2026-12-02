import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/contexts/ProfileContext";
import { AVATAR_OUTPUT_SIZE, avatarFileError, parseUploadedAvatar, resolveAvatar, squareCrop, uploadAvatarPath } from "@/lib/avatar";
import { AVATAR_IDS, AvatarSvg } from "@/lib/avatars";

async function cropToSquareJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const { sx, sy, size } = squareCrop(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = AVATAR_OUTPUT_SIZE;
  canvas.getContext("2d")!.drawImage(bitmap, sx, sy, size, size, 0, 0, AVATAR_OUTPUT_SIZE, AVATAR_OUTPUT_SIZE);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("crop"))), "image/jpeg", 0.88));
}

export function AvatarPicker({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { profile, userId, updateProfile } = useProfile();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = resolveAvatar(profile, userId, AVATAR_IDS);

  // The previous private photo is removed whenever the learner replaces or removes it.
  const save = async (next: { avatar_url: string | null; avatar_id: string | null }) => {
    const previous = parseUploadedAvatar(profile?.["avatar_url"] as string | null | undefined, userId);
    const { error: e } = await updateProfile(next);
    if (e) throw e;
    if (previous && next.avatar_url !== `upload:${previous}`) await supabase.storage.from("avatars").remove([previous]);
  };

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError("");
    try { await fn(); onOpenChange(false); } catch { setError("تعذّر حفظ الصورة، حاول مرة أخرى."); } finally { setBusy(false); }
  };

  const onFile = (file: File | undefined) => {
    if (!file || !userId) return;
    const refused = avatarFileError(file);
    if (refused) { setError(refused); return; }
    void run(async () => {
      const blob = await cropToSquareJpeg(file);
      const path = uploadAvatarPath(userId);
      const { error: up } = await supabase.storage.from("avatars").upload(path, blob, { contentType: "image/jpeg", upsert: false });
      if (up) throw up;
      await save({ avatar_url: `upload:${path}`, avatar_id: null });
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="avatar-picker" style={{ fontFamily: "Cairo, sans-serif" }}>
        <DialogHeader>
          <DialogTitle>تغيير الصورة</DialogTitle>
          <DialogDescription>ارفع صورتك (تُقصّ مربّعة، حتى ٢ ميغابايت) أو اختر صورة رمزية جاهزة.</DialogDescription>
        </DialogHeader>
        <input ref={fileRef} type="file" accept="image/*" hidden data-testid="avatar-file" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
        <Button className="avatar-picker-upload" disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? "جارٍ الحفظ…" : "رفع صورة من جهازي"}</Button>
        <div className="avatar-picker-grid" role="radiogroup" aria-label="صور رمزية جاهزة">
          {AVATAR_IDS.map((id) => {
            const selected = current.kind === "preset" && current.id === id;
            return (
              <button key={id} type="button" role="radio" aria-checked={selected} aria-label={`صورة رمزية ${id.slice(1)}`} disabled={busy}
                className={selected ? "selected" : ""} onClick={() => void run(() => save({ avatar_url: null, avatar_id: id }))}>
                <AvatarSvg id={id} size={56} title="" />
              </button>
            );
          })}
        </div>
        {current.kind !== "initial" && <Button variant="ghost" disabled={busy} onClick={() => void run(() => save({ avatar_url: null, avatar_id: null }))}>إزالة الصورة</Button>}
        {error && <p role="alert" className="avatar-picker-error">{error}</p>}
      </DialogContent>
    </Dialog>
  );
}
