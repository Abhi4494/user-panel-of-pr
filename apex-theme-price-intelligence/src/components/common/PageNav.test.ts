import { describe, expect, it } from "vitest";
import { visiblePages } from "./PageNav";

describe("visiblePages", () => {
  it("shows every page when there are few", () => {
    expect(visiblePages(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });
  it("collapses the middle of a long list", () => {
    expect(visiblePages(1, 910)).toEqual([1, 2, 3, 4, "…", 910]);
    expect(visiblePages(50, 910)).toEqual([1, "…", 49, 50, 51, "…", 910]);
    expect(visiblePages(910, 910)).toEqual([1, "…", 907, 908, 909, 910]);
  });
  it("does not hide a single page behind an ellipsis", () => {
    expect(visiblePages(4, 10)).toEqual([1, 2, 3, 4, 5, "…", 10]);
  });
});
