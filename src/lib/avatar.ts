/** Profile avatar rules. Uploaded photos live in profiles.avatar_url as "upload:<userId>/avatar-<ms>.jpg"; ready-made pictures keep their existing profiles.avatar_id key. */
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_OUTPUT_SIZE = 512;

export type ResolvedAvatar =
  | { kind: "upload"; path: string }
  | { kind: "preset"; id: string }
  | { kind: "initial" };

/** Storage path of an uploaded photo, only when it sits inside the owner's own folder. */
export function parseUploadedAvatar(value: string | null | undefined, userId?: string | null): string | null {
  if (!value) return null;
  const upload = /^upload:([0-9a-f-]{36})\/avatar-\d{10,16}\.jpg$/.exec(value);
  if (!upload || (userId && upload[1] !== userId)) return null;
  return value.slice(7);
}

/** Uploaded photo wins, then a chosen ready-made picture, otherwise the first-letter circle. */
export function resolveAvatar(
  profile: { [key: string]: unknown } | null | undefined,
  userId: string | null | undefined,
  presetIds: readonly string[],
): ResolvedAvatar {
  const stored = profile?.["avatar_url"];
  const path = parseUploadedAvatar(typeof stored === "string" ? stored : null, userId);
  if (path) return { kind: "upload", path };
  const id = profile?.["avatar_id"];
  if (typeof id === "string" && presetIds.includes(id)) return { kind: "preset", id };
  return { kind: "initial" };
}

export const uploadAvatarPath = (userId: string, now = Date.now()) => `${userId}/avatar-${now}.jpg`;

/** Centered square crop of the source image. */
export function squareCrop(width: number, height: number) {
  const size = Math.min(width, height);
  return { sx: Math.round((width - size) / 2), sy: Math.round((height - size) / 2), size };
}

/** Arabic reason a chosen file is refused, or null when it may be uploaded. */
export function avatarFileError(file: { type: string; size: number }): string | null {
  if (!file.type.startsWith("image/")) return "اختر ملف صورة.";
  if (file.size > AVATAR_MAX_BYTES) return "الحد الأقصى لحجم الصورة ٢ ميغابايت.";
  return null;
}

export function avatarInitial(name: string | null | undefined) {
  return (name || "?").trim().charAt(0).toUpperCase() || "?";
}

/** Every stored photo of a deleted account, always inside that account's own folder. */
export function avatarPathsToDelete(userId: string, files: readonly { name: string }[]): string[] {
  return files.map((f) => `${userId}/${f.name}`);
}
