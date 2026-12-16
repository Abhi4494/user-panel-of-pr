import { describe, expect, it } from "vitest";
import { formatAgo, formatCapacity, formatCapacityShort, formatDaysAgo, formatGlobalShare } from "./format";

describe("capacity", () => {
  it("shows kt per year below 1,000 and Mt per year above", () => {
    expect(formatCapacity(850)).toBe("850 kt/yr");
    expect(formatCapacity(1200)).toBe("1.2 Mt/yr");
    expect(formatCapacity(5600)).toBe("5.6 Mt/yr");
    expect(formatCapacity(1000)).toBe("1.0 Mt/yr");
  });

  it("has a compact form for the map card", () => {
    expect(formatCapacityShort(740)).toBe("740K t/y");
    expect(formatCapacityShort(1200)).toBe("1.2M t/y");
  });
});

describe("formatGlobalShare", () => {
  it("keeps up to two decimals", () => {
    expect(formatGlobalShare(0.34)).toBe("0.34% global");
    expect(formatGlobalShare(0.5)).toBe("0.5% global");
    expect(formatGlobalShare(3)).toBe("3% global");
  });
});

describe("relative time", () => {
  const now = Date.parse("2026-06-13T12:00:00.000Z");
  const before = (ms: number) => new Date(now - ms).toISOString();

  it("formats an update time", () => {
    expect(formatAgo(before(10_000), now)).toBe("just now");
    expect(formatAgo(before(5 * 60_000), now)).toBe("5m ago");
    expect(formatAgo(before(6 * 3_600_000), now)).toBe("6h ago");
    expect(formatAgo(before(50 * 3_600_000), now)).toBe("2d ago");
  });

  it("formats whole days", () => {
    expect(formatDaysAgo(0)).toBe("today");
    expect(formatDaysAgo(1)).toBe("1 day ago");
    expect(formatDaysAgo(3)).toBe("3 days ago");
  });
});
