import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { buildHandoffRequest, parseHandoffUrl, AI_PORTAL_HOME_URL, TRADING_HANDOFF_URL } from "./trading-handoff";
import { verifySync } from "./portal-sync";

describe("trading hand-off", () => {
  test("request is signed so the Trading portal can verify it with the shared secret", async () => {
    const now = 1_800_000_000_000;
    const r = await buildHandoffRequest("s3cret", " User@Example.COM ", "Ali", now, "evt-12345678");
    expect(JSON.parse(r.body).email).toBe("user@example.com");
    expect(await verifySync("s3cret", r.headers["x-timestamp"], r.headers["x-signature"], r.body, now)).toBe(true);
    expect(await verifySync("other", r.headers["x-timestamp"], r.headers["x-signature"], r.body, now)).toBe(false);
  });
  test("only https links on trading.portal.coursi.ai are followed", () => {
    expect(parseHandoffUrl({ url: "https://trading.portal.coursi.ai/a/ABC123" })).toBe("https://trading.portal.coursi.ai/a/ABC123");
    expect(parseHandoffUrl({ url: "https://evil.example/a/x" })).toBeNull();
    expect(parseHandoffUrl({ url: "http://trading.portal.coursi.ai/a/x" })).toBeNull();
    expect(parseHandoffUrl({ url: "https://trading.portal.coursi.ai.evil.com/" })).toBeNull();
    expect(parseHandoffUrl(null)).toBeNull();
  });
  test("return target and endpoint", () => {
    expect(AI_PORTAL_HOME_URL).toBe("https://ai.portal.coursi.ai/dashboard");
    expect(TRADING_HANDOFF_URL.startsWith("https://trading.portal.coursi.ai/")).toBe(true);
  });
  test("capacitor allows navigation to the Trading portal and keeps the live server url", () => {
    const cfg = readFileSync("capacitor.config.ts", "utf8");
    expect(cfg).toContain('allowNavigation: ["trading.portal.coursi.ai"]');
    expect(cfg).toContain('url: "https://ai.portal.coursi.ai"');
  });
  test("Trading and bundle payment cards on /offers stay web-only", () => {
    const src = readFileSync("src/routes/offers.tsx", "utf8");
    const t = src.indexOf("TRADING_OFFERS.map"), b = src.indexOf("BUNDLE_OFFERS.map");
    expect(src.lastIndexOf("{!native && (<>", t)).toBeGreaterThan(-1);
    expect(src.slice(src.lastIndexOf("{!native && (<>", b), b)).not.toContain("</>)}");
    expect(src.slice(src.lastIndexOf("{!native && (<>", t), t)).not.toContain("</>)}");
  });
});
