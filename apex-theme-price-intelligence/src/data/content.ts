// Mock editorial / operational content used by the News, Live Disruption, My Space, Inrity AI and Dashboard pages.

export const SEVERITIES = ["Critical", "High", "Medium", "Low"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const DISRUPTION_TYPES = ["Unplanned", "Planned"] as const;
export type DisruptionType = (typeof DISRUPTION_TYPES)[number];

export type DisruptionStatus = "Active" | "Delayed" | "Resolved";
export type DisruptionRegion = "Americas" | "Europe" | "Middle East" | "Asia Pacific";

export interface Disruption {
  id: string;
  facility: string;
  /** Owner or operator, shown under the facility name. */
  operator: string;
  /** "Steam Cracker", "Methanol Plant"... */
  facilityType: string;
  city: string;
  country: string;
  region: DisruptionRegion;
  product: string;
  type: DisruptionType;
  severity: Severity;
  /** Plant capacity in kt per year. */
  volumeKtpa: number;
  /** Share of global supply, in percent. */
  sharePct: number;
  /** Impact score out of `Methodology.maxScore`. */
  score: number;
  status: DisruptionStatus;
  /** ISO timestamp the event started. */
  startedAt: string;
  /** Days still to run, 0 once resolved. */
  daysLeft: number;
  /** ISO timestamp of the last update from the source. */
  updatedAt: string;
  /** [longitude, latitude] */
  coords: [number, number];
  summary: string;
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** Mock timestamps relative to now, so "started 3 days ago" stays true whenever the app is opened. */
const ago = (days: number, hours = 0) => new Date(Date.now() - days * DAY - hours * HOUR).toISOString();

export const DISRUPTIONS: Disruption[] = [
  { id: "d1", facility: "Naphtachimie Lavera", operator: "Naphtachimie", facilityType: "Steam Cracker", city: "Marseille", country: "France", region: "Europe", product: "Ethylene", type: "Planned", severity: "Medium", volumeKtpa: 740, sharePct: 0.34, score: 6, status: "Active", startedAt: ago(3), daysLeft: 21, updatedAt: ago(0, 6), coords: [5.0, 43.4], summary: "Steam cracker turnaround, Marseille." },
  { id: "d2", facility: "Shell Pernis", operator: "Shell", facilityType: "Refinery & Cracker", city: "Rotterdam", country: "Netherlands", region: "Europe", product: "Propylene", type: "Unplanned", severity: "Critical", volumeKtpa: 1200, sharePct: 0.55, score: 12, status: "Active", startedAt: ago(1), daysLeft: 9, updatedAt: ago(0, 1), coords: [4.4, 51.9], summary: "Unplanned shutdown after compressor trip." },
  { id: "d3", facility: "LyondellBasell Maasvlakte", operator: "LyondellBasell", facilityType: "Steam Cracker", city: "Rotterdam", country: "Netherlands", region: "Europe", product: "Ethylene", type: "Unplanned", severity: "High", volumeKtpa: 850, sharePct: 0.39, score: 9, status: "Active", startedAt: ago(4), daysLeft: 14, updatedAt: ago(0, 3), coords: [4.0, 51.95], summary: "Reduced run rates after furnace fault." },
  { id: "d4", facility: "Dow Freeport", operator: "Dow", facilityType: "Chemical Complex", city: "Freeport", country: "USA", region: "Americas", product: "Methanol", type: "Unplanned", severity: "High", volumeKtpa: 1900, sharePct: 1.73, score: 9, status: "Delayed", startedAt: ago(6), daysLeft: 30, updatedAt: ago(0, 12), coords: [-95.3, 28.9], summary: "Storm related outage on the Gulf Coast." },
  { id: "d5", facility: "ExxonMobil Baytown", operator: "ExxonMobil", facilityType: "Polyethylene Plant", city: "Baytown", country: "USA", region: "Americas", product: "HDPE", type: "Planned", severity: "Medium", volumeKtpa: 540, sharePct: 1.08, score: 6, status: "Active", startedAt: ago(5), daysLeft: 18, updatedAt: ago(1), coords: [-94.9, 29.7], summary: "Planned maintenance turnaround." },
  { id: "d6", facility: "Reliance Jamnagar", operator: "Reliance Industries", facilityType: "Refinery Complex", city: "Jamnagar", country: "India", region: "Asia Pacific", product: "Urea", type: "Planned", severity: "Medium", volumeKtpa: 3800, sharePct: 1.9, score: 5, status: "Resolved", startedAt: ago(26), daysLeft: 0, updatedAt: ago(2), coords: [70.1, 22.3], summary: "Planned turnaround completed." },
  { id: "d7", facility: "Lotte Daesan", operator: "Lotte Chemical", facilityType: "Polypropylene Plant", city: "Daesan", country: "South Korea", region: "Asia Pacific", product: "Polypropylene", type: "Planned", severity: "Low", volumeKtpa: 1100, sharePct: 1.4, score: 3, status: "Resolved", startedAt: ago(9), daysLeft: 0, updatedAt: ago(3), coords: [126.4, 37.0], summary: "Minor line maintenance." },
  { id: "d8", facility: "Sinopec Zhenhai", operator: "Sinopec", facilityType: "Steam Cracker", city: "Ningbo", country: "China", region: "Asia Pacific", product: "Ethylene", type: "Unplanned", severity: "High", volumeKtpa: 1000, sharePct: 0.46, score: 8, status: "Active", startedAt: ago(2), daysLeft: 11, updatedAt: ago(0, 2), coords: [121.7, 30.0], summary: "Feedstock supply interruption." },
  { id: "d9", facility: "BASF Ludwigshafen Verbund", operator: "BASF", facilityType: "Steam Cracker", city: "Ludwigshafen", country: "Germany", region: "Europe", product: "Ethylene", type: "Unplanned", severity: "High", volumeKtpa: 1100, sharePct: 0.5, score: 11, status: "Active", startedAt: ago(5), daysLeft: 25, updatedAt: ago(0, 4), coords: [8.43, 49.49], summary: "Steam cracker outage at the Verbund site." },
  { id: "d10", facility: "OCI Beaumont Methanol", operator: "OCI Global", facilityType: "Methanol Plant", city: "Beaumont", country: "USA", region: "Americas", product: "Methanol", type: "Unplanned", severity: "Medium", volumeKtpa: 1800, sharePct: 1.64, score: 7, status: "Active", startedAt: ago(7), daysLeft: 12, updatedAt: ago(0, 8), coords: [-94.1, 30.1], summary: "Feed gas curtailment after a pipeline restriction." },
  { id: "d11", facility: "Borouge Ruwais Complex", operator: "ADNOC / Borealis", facilityType: "Polyolefin Complex", city: "Ruwais", country: "UAE", region: "Middle East", product: "HDPE", type: "Planned", severity: "Medium", volumeKtpa: 1500, sharePct: 3.0, score: 6, status: "Active", startedAt: ago(8), daysLeft: 16, updatedAt: ago(1), coords: [52.73, 24.11], summary: "Planned turnaround on the polyolefin trains." },
  { id: "d12", facility: "Qafco Train 5 & 6", operator: "Qatar Fertiliser Co.", facilityType: "Urea Plant", city: "Mesaieed", country: "Qatar", region: "Middle East", product: "Urea", type: "Planned", severity: "Medium", volumeKtpa: 5600, sharePct: 2.8, score: 5, status: "Resolved", startedAt: ago(30), daysLeft: 0, updatedAt: ago(4), coords: [51.55, 24.99], summary: "Turnaround completed ahead of schedule." },
  { id: "d13", facility: "SABIC Jubail United", operator: "SABIC", facilityType: "Ethylene Glycol Plant", city: "Jubail", country: "Saudi Arabia", region: "Middle East", product: "MEG", type: "Unplanned", severity: "Low", volumeKtpa: 450, sharePct: 0.6, score: 3, status: "Active", startedAt: ago(1), daysLeft: 5, updatedAt: ago(0, 5), coords: [49.65, 27.0], summary: "Short feed gas curtailment." },
  { id: "d14", facility: "Petronas Pengerang", operator: "Petronas", facilityType: "Naphtha Cracker", city: "Pengerang", country: "Malaysia", region: "Asia Pacific", product: "Polyethylene", type: "Planned", severity: "Medium", volumeKtpa: 1200, sharePct: 1.0, score: 6, status: "Active", startedAt: ago(10), daysLeft: 12, updatedAt: ago(1, 6), coords: [104.1, 1.38], summary: "Scheduled cracker maintenance." },
  { id: "d15", facility: "Braskem Camaçari", operator: "Braskem", facilityType: "Petrochemical Complex", city: "Camaçari", country: "Brazil", region: "Americas", product: "Polyethylene", type: "Unplanned", severity: "Medium", volumeKtpa: 1300, sharePct: 1.1, score: 7, status: "Active", startedAt: ago(2), daysLeft: 8, updatedAt: ago(0, 9), coords: [-38.3, -12.7], summary: "Power interruption at the complex." },
  { id: "d16", facility: "Qenos Botany", operator: "Qenos", facilityType: "Polyethylene Plant", city: "Sydney", country: "Australia", region: "Asia Pacific", product: "Polyethylene", type: "Planned", severity: "Low", volumeKtpa: 300, sharePct: 0.3, score: 2, status: "Active", startedAt: ago(4), daysLeft: 6, updatedAt: ago(2), coords: [151.2, -33.95], summary: "Reactor inspection stop." },
  { id: "d17", facility: "Mitsui Chemicals Chiba", operator: "Mitsui Chemicals", facilityType: "Steam Cracker", city: "Chiba", country: "Japan", region: "Asia Pacific", product: "Ethylene", type: "Planned", severity: "Medium", volumeKtpa: 612, sharePct: 0.28, score: 6, status: "Active", startedAt: ago(6), daysLeft: 14, updatedAt: ago(0, 7), coords: [140.1, 35.6], summary: "Periodic cracker shutdown maintenance." },
];

/** Counts a week ago, the baseline the KPI trend chips ("+1", "steady") compare against. */
export const DISRUPTION_KPI_BASELINE = { active: 12, critical: 0, high: 4 };

/** Colour of a score step or impact level in the methodology dialog. */
export type ScoreTone = "red" | "amber" | "green";

/** One step of the scoring scale shown next to a factor ("+3 / +2 / +1"). */
export interface ScorePoint {
  points: number;
  tone: ScoreTone;
}

export interface MethodologyFactor {
  id: string;
  /** Share of the total score, in percent. */
  weight: number;
  title: string;
  text: string;
  scale: ScorePoint[];
}

export interface MethodologyThreshold {
  id: string;
  level: string;
  range: string;
  text: string;
  tone: ScoreTone;
}

export interface MethodologyExample {
  title: string;
  subtitle: string;
  rows: { label: string; detail: string; points: number }[];
  total: { label: string; score: number; outcome: { label: string; tone: ScoreTone } };
}

/** The "Impact Assessment Methodology" dialog: everything it prints comes from this object. */
export interface Methodology {
  title: string;
  subtitle: string;
  intro: string;
  maxScore: number;
  factors: MethodologyFactor[];
  thresholds: MethodologyThreshold[];
  example: MethodologyExample;
  footnote: string;
}

const SCALE: ScorePoint[] = [
  { points: 3, tone: "red" },
  { points: 2, tone: "amber" },
  { points: 1, tone: "green" },
];

export const DISRUPTION_METHODOLOGY: Methodology = {
  title: "Impact Assessment Methodology",
  subtitle: "How disruption severity levels are determined",
  intro:
    "Each plant disruption is assessed using a multi-factor scoring model. The severity level reflects the combined effect of capacity loss, event type, duration, and downstream chain effects.",
  maxScore: 12,
  factors: [
    { id: "capacity", weight: 40, title: "Capacity as % of global supply", text: "Affected plant capacity vs total global. Higher share, greater market impact.", scale: SCALE },
    { id: "event", weight: 25, title: "Event type", text: "Unplanned outages have higher impact because markets have not priced in the supply loss.", scale: SCALE },
    { id: "duration", weight: 20, title: "Estimated duration", text: "Longer outages compound supply loss. Extended shutdowns deplete inventories.", scale: SCALE },
    { id: "chain", weight: 15, title: "Downstream chain effect", text: "A cracker outage cascades to PE, PP, EO, EG. Upstream events affect more products.", scale: SCALE },
  ],
  thresholds: [
    { id: "high", level: "High", range: "8–12 pts", text: "Large capacity (>1M t/y), unplanned outage, cracker or refinery, extended duration.", tone: "red" },
    { id: "medium", level: "Medium", range: "5–7 pts", text: "Mid-size capacity (300K–1M t/y), planned turnaround in a key region.", tone: "amber" },
    { id: "low", level: "Low", range: "1–4 pts", text: "Small capacity (<300K t/y), planned, short duration, surplus market.", tone: "green" },
  ],
  example: {
    title: "BASF Ludwigshafen — Steam Cracker",
    subtitle: "1.1 M t/y Ethylene · Unplanned outage · >30 days",
    rows: [
      { label: "Capacity % of global", detail: "1.1M / 220M = 0.5%", points: 2 },
      { label: "Event type", detail: "Unplanned outage", points: 3 },
      { label: "Duration", detail: "Estimated >30 days", points: 3 },
      { label: "Chain effect", detail: "Steam Cracker → PE, PP, EO", points: 3 },
    ],
    total: { label: "Total score", score: 11, outcome: { label: "High impact", tone: "red" } },
  },
  footnote: "Live updates every 6 hours · scores recalculated from plant operators, trade sources and regional market reports.",
};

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
