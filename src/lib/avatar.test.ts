import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { AVATAR_MAX_BYTES, avatarPathsToDelete, avatarFileError, avatarInitial, parseUploadedAvatar, resolveAvatar, squareCrop, uploadAvatarPath } from "./avatar";

const uid = "b99967ca-a614-40d1-bf10-7fdd344d262c";
const presets = ["a1", "a2", "a12"];

describe("profile avatars", () => {
  test("the default is the first-letter circle", () => {
    assert.deepEqual(resolveAvatar({ avatar_url: null, avatar_id: null }, uid, presets), { kind: "initial" });
    assert.deepEqual(resolveAvatar(null, uid, presets), { kind: "initial" });
    assert.equal(avatarInitial(" qasim"), "Q");
    assert.equal(avatarInitial(""), "?");
  });
  test("an existing ready-made picture keeps its stored key", () => {
    assert.deepEqual(resolveAvatar({ avatar_id: "a12" }, uid, presets), { kind: "preset", id: "a12" });
    assert.deepEqual(resolveAvatar({ avatar_id: "a99" }, uid, presets), { kind: "initial" });
  });
  test("an uploaded photo wins and is only read from the owner's own folder", () => {
    const path = uploadAvatarPath(uid, 1764700000000);
    assert.deepEqual(resolveAvatar({ avatar_url: `upload:${path}`, avatar_id: "a1" }, uid, presets), { kind: "upload", path });
    assert.equal(parseUploadedAvatar(`upload:${path}`, "00000000-0000-0000-0000-000000000000"), null);
    assert.equal(parseUploadedAvatar("upload:../x.jpg", uid), null);
  });
  test("photos are limited to 2 MB images", () => {
    assert.equal(avatarFileError({ type: "image/png", size: AVATAR_MAX_BYTES }), null);
    assert.ok(avatarFileError({ type: "image/png", size: AVATAR_MAX_BYTES + 1 }));
    assert.ok(avatarFileError({ type: "application/pdf", size: 10 }));
  });
  test("deleting an account removes every photo in that account's folder only", () => {
    assert.deepEqual(avatarPathsToDelete(uid, [{ name: "avatar-1.jpg" }, { name: "avatar-2.jpg" }]), [`${uid}/avatar-1.jpg`, `${uid}/avatar-2.jpg`]);
  });
  test("photos are cropped to a centred square", () => {
    assert.deepEqual(squareCrop(1200, 800), { sx: 200, sy: 0, size: 800 });
  });
});
