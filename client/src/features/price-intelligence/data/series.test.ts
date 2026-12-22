import { describe, expect, it } from "vitest";
import { buildSeries, buildSparkline, RANGES } from "./series";
import { PRODUCTS } from "./products";
import { formatCompactPrice, formatPct } from "@/features/price-intelligence/lib/format";

describe("buildSeries", () => {
  it("is deterministic for the same key", () => {
    expect(buildSeries("styrene", 1335, "6M")).toEqual(buildSeries("styrene", 1335, "6M"));
  });

  it("ends the historical line at the current price and starts the forecast there", () => {
    const pts = buildSeries("styrene", 1335, "6M", 4);
    const lastHist = [...pts].reverse().find((p) => p.historical !== undefined)!;
    expect(lastHist.forecast).toBe(lastHist.historical);
    expect(pts.filter((p) => p.historical === undefined)).toHaveLength(4);
  });

  it("returns the requested number of historical months per range", () => {
    const counts = RANGES.map((r) => buildSeries("x", 100, r).filter((p) => p.historical !== undefined).length);
    expect(counts).toEqual([3, 6, 12, 36, 60, 96]);
  });
});

describe("buildSparkline", () => {
  it("returns the requested number of points", () => {
    expect(buildSparkline("k", 100, 10)).toHaveLength(10);
  });
});

describe("catalogue", () => {
  it("has unique slugs and 6 open commodities", () => {
    expect(new Set(PRODUCTS.map((p) => p.slug)).size).toBe(PRODUCTS.length);
    expect(PRODUCTS.filter((p) => !p.locked)).toHaveLength(6);
  });
});

describe("format", () => {
  it("formats compact prices and percentages", () => {
    expect(formatCompactPrice(1245)).toBe("$1.2K");
    expect(formatCompactPrice(239)).toBe("$239");
    expect(formatPct(12.3)).toBe("+12.3%");
    expect(formatPct(-2.1)).toBe("−2.1%");
  });
});
