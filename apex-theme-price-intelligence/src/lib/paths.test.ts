import { describe, expect, it } from "vitest";
import { oldUiPath, paths } from "./paths";

describe("oldUiPath", () => {
  it("maps the dashboard home to the old dashboard", () => {
    expect(oldUiPath(paths.home)).toBe("/dashboard/index");
  });

  it("maps a product page to the old product graph route", () => {
    expect(oldUiPath(paths.product("styrene"))).toBe("/price-trend-dashboard/styrene");
  });

  it("sends every other screen to the old Price Trends dashboard", () => {
    for (const p of [paths.explore, paths.compare, paths.news, paths.disruption, paths.workspace, paths.inrity, paths.trends]) {
      expect(oldUiPath(p)).toBe("/dashboard/pricetrend");
    }
  });
});
