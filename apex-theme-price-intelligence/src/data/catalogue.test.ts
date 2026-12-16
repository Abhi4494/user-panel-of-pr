import { describe, expect, it } from "vitest";
import { CATALOGUE, gradesFor, locationsFor, matchCatalogue } from "./catalogue";
import { PRODUCTS } from "./products";

describe("matchCatalogue", () => {
  it("returns every product for an empty query", () => {
    expect(matchCatalogue("")).toHaveLength(PRODUCTS.length);
    expect(matchCatalogue("   ")).toHaveLength(PRODUCTS.length);
  });

  it("matches the product name, ignoring case", () => {
    expect(matchCatalogue("ACE").map((p) => p.slug)).toContain("acetic-acid");
    expect(matchCatalogue("zzz")).toEqual([]);
  });

  it("places every product in an industry and a sub category", () => {
    for (const p of CATALOGUE) {
      expect(p.industry).not.toBe("");
      expect(p.subCategory).not.toBe("Other");
    }
  });
});

describe("locationsFor / gradesFor", () => {
  it("lists the product's own region and grade first, without repeats", () => {
    for (const p of PRODUCTS) {
      const locations = locationsFor(p);
      expect(locations[0]).toBe(p.region);
      expect(new Set(locations).size).toBe(locations.length);
      const grades = gradesFor(p, p.region);
      expect(grades[0]).toBe(p.grade);
      expect(new Set(grades).size).toBe(grades.length);
    }
  });

  it("is stable between calls", () => {
    const p = PRODUCTS[1]!;
    expect(locationsFor(p)).toEqual(locationsFor(p));
    expect(gradesFor(p, "China")).toEqual(gradesFor(p, "China"));
  });
});
