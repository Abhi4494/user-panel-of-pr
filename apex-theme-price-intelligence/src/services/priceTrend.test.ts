import { describe, expect, it } from "vitest";
import { sliceRange, toBlocks, toBullets, toSeries } from "./priceTrend";

const rowsOf = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ date: `2026-${String(i + 1).padStart(2, "0")}-01`, price: 100 + i, isForecast: i >= n - 2 }));

describe("toSeries", () => {
  it("splits actual and forecast points and joins the dashed line to the last actual point", () => {
    const s = toSeries(rowsOf(6), 0);
    expect(s).toHaveLength(6);
    expect(s[3]).toMatchObject({ historical: 103, forecast: 103 });
    expect(s[4]).toEqual({ date: "2026-05-01", label: "May 2026", forecast: 104 });
  });
  it("falls back to forecastCount when rows carry no flag", () => {
    const s = toSeries(rowsOf(4).map(({ date, price }) => ({ date, price })), 1);
    expect(s[3]?.forecast).toBe(103);
    expect(s[3]?.historical).toBeUndefined();
  });
});

describe("sliceRange", () => {
  it("keeps the last N months of actuals and every forecast point", () => {
    const s = toSeries(
      Array.from({ length: 12 }, (_, i) => ({ date: `2026-${String(i + 1).padStart(2, "0")}-01`, price: i, isForecast: i >= 10 })),
      0,
    );
    const last3 = sliceRange(s, "3M");
    expect(last3[0]?.date).toBe("2026-07-01");
    expect(last3).toHaveLength(6);
    expect(sliceRange(s, "Max")).toHaveLength(12);
  });
});

describe("toBullets", () => {
  it("turns editor HTML into plain lines", () => {
    expect(toBullets("<ul><li>One &amp; two</li><li> Three </li></ul>")).toEqual(["One & two", "Three"]);
  });
});

describe("toBlocks", () => {
  it("keeps paragraphs and list items apart, in order", () => {
    expect(toBlocks("<p>Key players&nbsp;</p>\n<ul>\n\t<li>A Co&rsquo;s</li>\n\t<li>B</li></ul>")).toEqual([
      { kind: "p", text: "Key players" },
      { kind: "li", text: "A Co\u2019s" },
      { kind: "li", text: "B" },
    ]);
  });
});
