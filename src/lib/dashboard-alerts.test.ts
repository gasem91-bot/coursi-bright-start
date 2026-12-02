import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { prioritizeDashboardAlerts } from "./dashboard-alerts";
import { dashboardCountry } from "./dashboard-account";

describe("dashboard alerts and account rows", () => {
  test("shows only the highest finished level", () => {
    assert.deepEqual(prioritizeDashboardAlerts(["beginner", "intermediate"], []), ["intermediate"]);
  });
  test("never shows more than three alerts and none when nothing happened", () => {
    assert.deepEqual(prioritizeDashboardAlerts(["beginner"], ["name", "exam", "next"]), ["beginner", "name", "exam"]);
    assert.deepEqual(prioritizeDashboardAlerts([], []), []);
  });
  test("the country row is hidden when no country is stored", () => {
    assert.equal(dashboardCountry({ country_name: " ", nationality_name: null }).known, false);
    assert.deepEqual(dashboardCountry({ nationality_name: "الأردن", nationality_code: "jo" }), { name: "الأردن", flag: "🇯🇴", known: true });
  });
});
