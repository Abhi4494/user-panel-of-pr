// Mock editorial / operational content used by the News, Live Disruption, My Space, Inrity AI and Dashboard pages.

export type Severity = "Critical" | "High" | "Medium" | "Low";
export type DisruptionType = "Unplanned" | "Planned";

export interface Disruption {
  id: string;
  facility: string;
  country: string;
  region: "Americas" | "Europe" | "Asia Pacific";
  product: string;
  type: DisruptionType;
  severity: Severity;
  volumeKtpa: number;
  status: "Active" | "Delayed" | "Resolved";
  daysLeft: number;
  /** [longitude, latitude] */
  coords: [number, number];
  summary: string;
}

export const DISRUPTIONS: Disruption[] = [
  { id: "d1", facility: "Naphtachimie Lavera", country: "France", region: "Europe", product: "Ethylene", type: "Planned", severity: "Medium", volumeKtpa: 740, status: "Active", daysLeft: 21, coords: [5.0, 43.4], summary: "Steam cracker turnaround, Marseille." },
  { id: "d2", facility: "Shell Pernis", country: "Netherlands", region: "Europe", product: "Propylene", type: "Unplanned", severity: "Critical", volumeKtpa: 1200, status: "Active", daysLeft: 9, coords: [4.4, 51.9], summary: "Unplanned shutdown after compressor trip." },
  { id: "d3", facility: "LyondellBasell Maasvlakte", country: "Netherlands", region: "Europe", product: "Ethylene", type: "Unplanned", severity: "High", volumeKtpa: 850, status: "Active", daysLeft: 14, coords: [4.0, 51.95], summary: "Reduced run rates after furnace fault." },
  { id: "d4", facility: "Dow Freeport", country: "USA", region: "Americas", product: "Methanol", type: "Unplanned", severity: "High", volumeKtpa: 1900, status: "Delayed", daysLeft: 30, coords: [-95.3, 28.9], summary: "Storm related outage on the Gulf Coast." },
  { id: "d5", facility: "ExxonMobil Baytown", country: "USA", region: "Americas", product: "HDPE", type: "Planned", severity: "Medium", volumeKtpa: 540, status: "Active", daysLeft: 18, coords: [-94.9, 29.7], summary: "Planned maintenance turnaround." },
  { id: "d6", facility: "Reliance Jamnagar", country: "India", region: "Asia Pacific", product: "Urea", type: "Planned", severity: "Medium", volumeKtpa: 3800, status: "Resolved", daysLeft: 0, coords: [70.1, 22.3], summary: "Planned turnaround completed." },
  { id: "d7", facility: "Lotte Daesan", country: "South Korea", region: "Asia Pacific", product: "Polypropylene", type: "Planned", severity: "Low", volumeKtpa: 1100, status: "Resolved", daysLeft: 0, coords: [126.4, 37.0], summary: "Minor line maintenance." },
  { id: "d8", facility: "Sinopec Zhenhai", country: "China", region: "Asia Pacific", product: "Ethylene", type: "Unplanned", severity: "High", volumeKtpa: 1000, status: "Active", daysLeft: 11, coords: [121.7, 30.0], summary: "Feedstock supply interruption." },
];

export interface Story {
  id: string;
  category: string;
  title: string;
  author: string;
  date: string;
  bookmarked: boolean;
}

const storyTitles = [
  "European styrene firm amid plant turnarounds, Rotterdam outage",
  "Benzene tightens as US Gulf exports rebound",
  "Cobalt sulfate prices climb on DRC export quota",
  "Naphtha cracker margins squeezed in Northeast Asia",
  "Polypropylene demand softens ahead of Q4 restocking",
  "Urea tender draws aggressive offers from Brazil",
  "Caustic soda supply tight after Australian plant fault",
  "LNG spot rises as Asian buyers return",
];

export const STORIES: Story[] = Array.from({ length: 16 }, (_, i) => ({
  id: `s${i + 1}`,
  category: ["CHEMICALS", "POLYMERS", "ENERGY", "FERTILIZERS"][i % 4]!,
  title: storyTitles[i % storyTitles.length]!,
  author: ["Sarah Chen", "Marco Rossi", "Aisha Khan", "Liam O'Neil"][i % 4]!,
  date: `Apr ${String(30 - (i % 9)).padStart(2, "0")}, 2026`,
  bookmarked: i % 5 === 1,
}));

export interface Insight {
  id: string;
  title: string;
  ago: string;
}

export const ANALYST_INSIGHTS: Insight[] = [
  { id: "i1", title: "European Ethylene Margins Squeezed as Naphtha Costs Surge Ahead of Cracker Turnaround Season", ago: "4h ago" },
  { id: "i2", title: "Styrene contract settles higher on tight NWE supply after Rotterdam outage", ago: "9h ago" },
  { id: "i3", title: "Asian benzene bids soften as downstream demand cools", ago: "1d ago" },
  { id: "i4", title: "Polystyrene converters report destocking ahead of the autumn season", ago: "2d ago" },
];

export const NEWS_FEED = [
  {
    id: "n1",
    tag: "SUPPLY",
    meta: "Week of Apr 20, 2026",
    title: "Tight supply keeps European styrene firm amid plant turnarounds",
    body: "Northwest European styrene supply remains constrained as two major producers extend scheduled turnarounds. Spot availability has tightened further following an unplanned outage at a 450 kt/yr unit in Rotterdam, lifting contract-to-spot premiums by roughly 4% WoW.",
  },
  {
    id: "n2",
    tag: "DEMAND",
    meta: "Week of Apr 13, 2026",
    title: "Downstream polystyrene and ABS converters report stable pull",
    body: "Benzene feedstock costs have edged higher after Turkey and the Middle East added export support, reinforcing cost-push pressure on producers across the region.",
  },
];

export interface WorkspaceItem {
  id: string;
  name: string;
  products: string[];
  basis: string;
  seed: string;
  base: number;
}

export const WORKSPACES: WorkspaceItem[] = [
  { id: "w1", name: "Styrene chain", products: ["Styrene", "Polystyrene", "Ethylbenzene"], basis: "Basket MoM", seed: "w1", base: 1300 },
  { id: "w2", name: "Gulf Coast energy", products: ["Ethylene", "Methanol"], basis: "Basket MoM", seed: "w2", base: 760 },
  { id: "w3", name: "Fertilizer watch", products: ["Urea", "Ammonia", "Potash"], basis: "Basket QoQ", seed: "w3", base: 430 },
  { id: "w4", name: "Polymers Asia", products: ["HDPE", "LLDPE", "Polypropylene"], basis: "Basket MoM", seed: "w4", base: 1060 },
  { id: "w5", name: "Aromatics", products: ["Benzene", "Toluene", "Xylene"], basis: "Basket MoM", seed: "w5", base: 860 },
];

export interface ChatThread {
  id: string;
  title: string;
  group: "Today" | "Yesterday" | "Earlier";
}

export const CHAT_THREADS: ChatThread[] = [
  { id: "c1", title: "Cobalt price spike", group: "Today" },
  { id: "c2", title: "Today's top movers", group: "Today" },
  { id: "c3", title: "Ethylene outlook", group: "Yesterday" },
  { id: "c4", title: "DRC supply disruption", group: "Yesterday" },
  { id: "c5", title: "Lithium benchmarks", group: "Earlier" },
  { id: "c6", title: "Nickel Q3 forecast", group: "Earlier" },
];

export const SUGGESTIONS = ["Summarize today's movers", "Show critical disruptions", "Ethylene outlook this week"];

export const REPORTS = [
  { id: "r1", kind: "PCR", date: "May 2026", read: "18 min read", title: "Whey Manufacturing Plant Project Report 2026", blurb: "Cost analysis, ROI scenarios and feasibility insights for greenfield whey plants in North America.", locked: false },
  { id: "r2", kind: "PCR", date: "May 2026", read: "22 min read", title: "Polypropylene Production Cost Benchmark", blurb: "CAPEX, OPEX and ROI across 12 reference plants by region, with sensitivity to feedstock price.", locked: true },
  { id: "r3", kind: "PCR", date: "Apr 2026", read: "14 min read", title: "Ethylene & Derivatives Cost Modeling Q2 2026", blurb: "Margin compression analysis with break-even pricing under three macro scenarios.", locked: true },
];
