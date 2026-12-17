import { describe, expect, it } from "vitest";
import { oldUiPath, paths } from "./paths";

describe("oldUiPath", () => {
  it("maps the dashboard home to the old dashboard", () => {
    expect(oldUiPath(paths.home)).toBe("/dashboard/index");
  });

  it("maps a product page to the old product graph route", () => {
    expect(oldUiPath(paths.product("styrene"))).toBe("/price-trend-dashboard/styrene");
  });

  it("maps the legacy product route to the old product graph route too", () => {
    expect(oldUiPath(`${paths.trends}/styrene`)).toBe("/price-trend-dashboard/styrene");
  });

  it("puts the product and its filters in the query string", () => {
    expect(paths.product("styrene", { location: "CN", grade: "" })).toBe(`${paths.trends}?product=styrene&location=CN`);
  });

  it("maps the account screens to the old account pages", () => {
    expect(oldUiPath(paths.profile)).toBe("/dashboard/profile");
    expect(oldUiPath(paths.changePassword)).toBe("/dashboard/change-password");
    expect(oldUiPath(paths.manageSubscription)).toBe("/dashboard/managesubscription");
  });

  it("sends every other screen to the old Price Trends dashboard", () => {
    for (const p of [paths.explore, paths.compare, paths.news, paths.disruption, paths.workspace, paths.inrity, paths.trends]) {
      expect(oldUiPath(p)).toBe("/dashboard/pricetrend");
    }
  });
});
