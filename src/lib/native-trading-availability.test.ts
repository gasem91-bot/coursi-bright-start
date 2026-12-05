import { test } from "node:test";
import assert from "node:assert/strict";
import { canOpenNativeTrading } from "./native-trading-availability";

test("iOS Trading requires build 4 or newer", async () => {
  for (const build of ["1", "2", "3"]) {
    assert.equal(await canOpenNativeTrading(true, async () => ({ platform: "ios", build })), false);
  }
  for (const build of ["4", "5"]) {
    assert.equal(await canOpenNativeTrading(true, async () => ({ platform: "ios", build })), true);
  }
});

test("Android Trading requires build 3 or newer", async () => {
  assert.equal(await canOpenNativeTrading(true, async () => ({ platform: "android", build: "2" })), false);
  for (const build of ["3", "4"]) {
    assert.equal(await canOpenNativeTrading(true, async () => ({ platform: "android", build })), true);
  }
});

test("web Trading remains hidden without requesting native app info", async () => {
  let calls = 0;
  assert.equal(await canOpenNativeTrading(false, async () => {
    calls += 1;
    return { platform: "ios", build: "4" };
  }), false);
  assert.equal(calls, 0);
});

test("failed app info hides Trading", async () => {
  assert.equal(await canOpenNativeTrading(true, async () => { throw new Error("Unavailable"); }), false);
});

test("unknown platforms and invalid build numbers hide Trading", async () => {
  assert.equal(await canOpenNativeTrading(true, async () => ({ platform: "web", build: "4" })), false);
  for (const build of ["", "unknown", "4beta", "4.1", "Infinity"]) {
    assert.equal(await canOpenNativeTrading(true, async () => ({ platform: "ios", build })), false);
  }
});