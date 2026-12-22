import { describe, expect, it } from "vitest";
import {
  DISRUPTIONS,
  DISRUPTION_KPI_BASELINE,
  DISRUPTION_METHODOLOGY,
  SEVERITIES,
  type Disruption,
} from "./content";
import { NO_FILTERS, buildDisruptionFeed, buildKpis, clusterByRegion, disruptionTiming, filterDisruptions, hasActiveFilters, sortDisruptions } from "./disruptions";
import { MAP_BOUNDS, MAP_HEIGHT, WORLD_LAND_PATH, projectLonLat } from "./worldMap";

const base: Disruption = {
  id: "t",
  facility: "Test Plant",
  operator: "Test Co",
  facilityType: "Steam Cracker",
  city: "City",
  country: "Land",
  region: "Europe",
  product: "Ethylene",
  type: "Unplanned",
  severity: "High",
  volumeKtpa: 500,
  sharePct: 0.5,
  score: 8,
  status: "Active",
  startedAt: "2026-06-10T00:00:00.000Z",
  daysLeft: 10,
  updatedAt: "2026-06-12T00:00:00.000Z",
  coords: [0, 0],
  summary: "",
};
const make = (patch: Partial<Disruption>): Disruption => ({ ...base, ...patch });

describe("filterDisruptions", () => {
  it("keeps everything when no filter is set", () => {
    expect(filterDisruptions(DISRUPTIONS, NO_FILTERS)).toHaveLength(DISRUPTIONS.length);
  });

  it("filters by severity, by type, and by both", () => {
    const critical = filterDisruptions(DISRUPTIONS, { severity: "Critical", type: "All" });
    expect(critical.length).toBeGreaterThan(0);
    expect(critical.every((d) => d.severity === "Critical")).toBe(true);

    const planned = filterDisruptions(DISRUPTIONS, { severity: "All", type: "Planned" });
    expect(planned.every((d) => d.type === "Planned")).toBe(true);

    const both = filterDisruptions(DISRUPTIONS, { severity: "Medium", type: "Unplanned" });
    expect(both.every((d) => d.severity === "Medium" && d.type === "Unplanned")).toBe(true);
  });

  it("knows when a filter is active", () => {
    expect(hasActiveFilters(NO_FILTERS)).toBe(false);
    expect(hasActiveFilters({ severity: "Low", type: "All" })).toBe(true);
    expect(hasActiveFilters({ severity: "All", type: "Planned" })).toBe(true);
  });
});

describe("sortDisruptions", () => {
  it("puts open events before resolved ones, then the most severe first", () => {
    const sorted = sortDisruptions([
      make({ id: "a", severity: "Critical", status: "Resolved" }),
      make({ id: "b", severity: "Low" }),
      make({ id: "c", severity: "High", daysLeft: 20 }),
      make({ id: "d", severity: "High", daysLeft: 5 }),
    ]);
    expect(sorted.map((d) => d.id)).toEqual(["d", "c", "b", "a"]);
  });
});

describe("buildKpis", () => {
  const baseline = { active: 1, critical: 0, high: 2 };

  it("counts active events and the regions they span", () => {
    const [active] = buildKpis([make({ id: "1" }), make({ id: "2", region: "Americas" }), make({ id: "3", status: "Delayed" })], baseline);
    expect(active).toMatchObject({ id: "active", value: 2, caption: "across 2 regions", trend: { kind: "up", label: "+1" } });
  });

  it("counts open critical, high and planned events only, and singularises the captions", () => {
    const kpis = buildKpis(
      [
        make({ id: "1", severity: "Critical" }),
        make({ id: "2", severity: "Critical", status: "Resolved" }),
        make({ id: "3", severity: "High", type: "Planned" }),
        make({ id: "4", severity: "High" }),
      ],
      { active: 3, critical: 1, high: 2 },
    );
    const byId = Object.fromEntries(kpis.map((k) => [k.id, k]));
    expect(byId.critical).toMatchObject({ value: 1, caption: "unplanned shutdown", trend: { kind: "flat", label: "steady" } });
    expect(byId.high).toMatchObject({ value: 2, caption: "major events" });
    expect(byId.planned).toMatchObject({ value: 1, caption: "turnaround" });
  });

  it("shows a falling count and flags delayed turnarounds", () => {
    const kpis = buildKpis([make({ id: "1", type: "Planned", status: "Delayed" })], { active: 4, critical: 0, high: 0 });
    // The only event is delayed, so nothing counts as active: 0 now against 4 a week ago.
    expect(kpis[0]).toMatchObject({ value: 0, caption: "none right now", trend: { kind: "down", label: "−4" } });
    expect(kpis[3]?.trend).toEqual({ kind: "warn", label: "1 delayed" });
  });

  it("reports planned work on schedule when none is delayed", () => {
    const planned = buildKpis([make({ type: "Planned" })], baseline)[3];
    expect(planned?.trend).toEqual({ kind: "ok", label: "on schedule" });
  });
});

describe("buildDisruptionFeed", () => {
  const feed = buildDisruptionFeed(DISRUPTIONS, DISRUPTION_METHODOLOGY, DISRUPTION_KPI_BASELINE);

  it("returns every part of the page", () => {
    expect(feed.items).toHaveLength(DISRUPTIONS.length);
    expect(feed.kpis.map((k) => k.id)).toEqual(["active", "critical", "high", "planned"]);
    expect(feed.facets.severities).toEqual(SEVERITIES);
    expect(feed.methodology.factors.length).toBeGreaterThan(0);
    expect(Number.isNaN(Date.parse(feed.updatedAt))).toBe(false);
  });

  it("starts with the most severe open event", () => {
    expect(feed.items[0]?.severity).toBe("Critical");
    expect(feed.items[0]?.status).not.toBe("Resolved");
  });
});

describe("mock data", () => {
  it("has unique ids and coordinates the map can draw", () => {
    expect(new Set(DISRUPTIONS.map((d) => d.id)).size).toBe(DISRUPTIONS.length);
    for (const d of DISRUPTIONS) {
      const { x, y } = projectLonLat(d.coords);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(MAP_BOUNDS.width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(MAP_HEIGHT);
      expect(d.score).toBeLessThanOrEqual(DISRUPTION_METHODOLOGY.maxScore);
    }
  });

  it("weights the methodology factors to 100%", () => {
    expect(DISRUPTION_METHODOLOGY.factors.reduce((sum, f) => sum + f.weight, 0)).toBe(100);
  });
});

describe("clusterByRegion", () => {
  it("groups by region and centres each group on its pins", () => {
    const clusters = clusterByRegion([
      make({ id: "1", region: "Europe", coords: [0, 50] }),
      make({ id: "2", region: "Europe", coords: [10, 50] }),
      make({ id: "3", region: "Americas", coords: [-100, 30] }),
    ]);
    expect(clusters.map((c) => [c.region, c.count])).toEqual([["Europe", 2], ["Americas", 1]]);
    const europe = clusters[0]!;
    expect(europe.ids).toEqual(["1", "2"]);
    expect(europe.center.x).toBeCloseTo((projectLonLat([0, 50]).x + projectLonLat([10, 50]).x) / 2);
    expect(europe.bounds.minY).toBe(europe.bounds.maxY);
  });

  it("returns nothing for no events", () => {
    expect(clusterByRegion([])).toEqual([]);
  });
});

describe("disruptionTiming", () => {
  const now = Date.parse("2026-06-13T12:00:00.000Z");

  it("splits an event into elapsed, remaining and total days", () => {
    const t = disruptionTiming({ startedAt: "2026-06-10T00:00:00.000Z", daysLeft: 18 }, now);
    expect(t).toMatchObject({ elapsed: 3, remaining: 18, total: 21 });
    expect(t.progress).toBeCloseTo(3 / 21);
  });

  it("is complete once nothing is left, and never negative", () => {
    expect(disruptionTiming({ startedAt: "2026-06-01T00:00:00.000Z", daysLeft: 0 }, now).progress).toBe(1);
    expect(disruptionTiming({ startedAt: "2026-07-01T00:00:00.000Z", daysLeft: 4 }, now)).toMatchObject({ elapsed: 0, total: 4, progress: 0 });
  });
});

describe("projectLonLat", () => {
  it("maps the corners of the map", () => {
    expect(projectLonLat([-180, MAP_BOUNDS.latTop])).toEqual({ x: 0, y: 0 });
    expect(projectLonLat([180, MAP_BOUNDS.latBottom])).toEqual({ x: MAP_BOUNDS.width, y: MAP_HEIGHT });
  });

  it("matches the land outline-solid's own projection (Lavera: 5.0°E 43.4°N)", () => {
    const { x, y } = projectLonLat([5.0, 43.4]);
    expect(x).toBeCloseTo(740, 1);
    expect(y).toBeCloseTo(162.4, 1);
  });

  it("ships a land outline-solid", () => {
    expect(WORLD_LAND_PATH.startsWith("M")).toBe(true);
    expect(WORLD_LAND_PATH.length).toBeGreaterThan(10_000);
  });
});
