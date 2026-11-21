import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildHandoffRequest, parseHandoffUrl, AI_PORTAL_HOME_URL, TRADING_HANDOFF_URL } from "./trading-handoff";
import { verifySync } from "./portal-sync";

describe("trading hand-off", () => {
  test("request is signed so the Trading portal can verify it with the shared secret", async () => {
    const now = 1_800_000_000_000;
    const r = await buildHandoffRequest("s3cret", " User@Example.COM ", "Ali", now, "evt-12345678");
    assert.equal(JSON.parse(r.body).email, "user@example.com");
    assert.equal(await verifySync("s3cret", r.headers["x-timestamp"], r.headers["x-signature"], r.body, now), true);
    assert.equal(await verifySync("other", r.headers["x-timestamp"], r.headers["x-signature"], r.body, now), false);
  });
  test("only https links on trading.portal.coursi.ai are followed", () => {
    assert.equal(parseHandoffUrl({ url: "https://trading.portal.coursi.ai/a/ABC123" }), "https://trading.portal.coursi.ai/a/ABC123");
    assert.equal(parseHandoffUrl({ url: "https://evil.example/a/x" }), null);
    assert.equal(parseHandoffUrl({ url: "http://trading.portal.coursi.ai/a/x" }), null);
    assert.equal(parseHandoffUrl({ url: "https://trading.portal.coursi.ai.evil.com/" }), null);
    assert.equal(parseHandoffUrl(null), null);
  });
  test("return target and endpoint", () => {
    assert.equal(AI_PORTAL_HOME_URL, "https://ai.portal.coursi.ai/dashboard");
    assert.equal(TRADING_HANDOFF_URL.startsWith("https://trading.portal.coursi.ai/"), true);
  });
  test("capacitor allows navigation to the Trading portal and keeps the live server url", () => {
    const cfg = readFileSync("capacitor.config.ts", "utf8");
    assert.ok(cfg.includes('allowNavigation: ["trading.portal.coursi.ai"]'));
    assert.ok(cfg.includes('url: "https://ai.portal.coursi.ai"'));
  });
  test("Trading and bundle payment cards on /offers stay web-only", () => {
    const src = readFileSync("src/routes/offers.tsx", "utf8");
    const t = src.indexOf("TRADING_OFFERS.map"), b = src.indexOf("BUNDLE_OFFERS.map");
    assert.ok(src.lastIndexOf("{!native && (<>", t) > -1);
    assert.ok(!src.slice(src.lastIndexOf("{!native && (<>", b), b).includes("</>)}"));
    assert.ok(!src.slice(src.lastIndexOf("{!native && (<>", t), t).includes("</>)}"));
  });
});
