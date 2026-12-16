export type Category = "Chemicals" | "Polymers" | "Energy" | "Fertilizers";
export type Continent = "North America" | "Asia" | "Europe" | "Africa" | "South America" | "Oceania";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Category;
  region: string;
  continent: Continent;
  grade: string;
  unit: string;
  price: number;
  momPct: number;
  qoqPct: number;
  /** Not part of the user's plan: shown blurred with an upgrade prompt. */
  locked: boolean;
}

export const CATEGORIES: Category[] = ["Chemicals", "Polymers", "Energy", "Fertilizers"];
export const CONTINENTS: Continent[] = ["North America", "Asia", "Europe", "Africa", "South America", "Oceania"];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type Seed = [name: string, category: Category, region: string, continent: Continent, grade: string, price: number, mom: number, qoq: number];

const seeds: Seed[] = [
  ["1,2 Cobalt Sulfate Heptahydrate", "Chemicals", "NW Europe", "Europe", "Standard", 1245, 12.3, 8.1],
  ["Styrene", "Chemicals", "NW Europe", "Europe", "Standard", 1335, 3.4, 2.2],
  ["Polystyrene", "Polymers", "SEA", "Asia", "General purpose", 1585, 3.2, 1.4],
  ["Ethylbenzene", "Chemicals", "NW Europe", "Europe", "99%", 1180, -2.1, -3.4],
  ["Benzene", "Chemicals", "US Gulf", "North America", "Standard", 925, 5.6, 4.2],
  ["Xylene", "Chemicals", "China", "Asia", "Mixed", 880, -1.8, -2.6],
  ["Toluene", "Chemicals", "Asia", "Asia", "Industrial", 780, -2.1, -1.1],
  ["Ethylene", "Energy", "NW Europe", "Europe", "Polymer grade", 1080, -1.6, -2.9],
  ["HDPE", "Polymers", "USA", "North America", "Injection", 1065, 2.4, 1.7],
  ["LLDPE", "Polymers", "China", "Asia", "Film", 1020, 1.1, 0.4],
  ["Polypropylene", "Polymers", "India", "Asia", "Homo-polymer", 1110, 4.5, 3.2],
  ["LNG", "Energy", "Japan", "Asia", "Spot", 12.85, 6.2, 9.3],
  ["Naphtha", "Energy", "Singapore", "Asia", "Heavy", 640, -4.3, -6.1],
  ["Methanol", "Chemicals", "USA", "North America", "Grade AA", 372, 1.9, 0.8],
  ["Urea", "Fertilizers", "Brazil", "South America", "Granular", 410, 7.8, 5.3],
  ["Ammonia", "Fertilizers", "Middle East", "Asia", "Anhydrous", 520, -3.1, 2.1],
  ["Phosphoric Acid", "Fertilizers", "Morocco", "Africa", "54% P2O5", 1180, 0.9, 1.6],
  ["Caustic Soda", "Chemicals", "Australia", "Oceania", "Flake 99%", 640, 2.7, 3.9],
  ["Acetic Acid", "Chemicals", "India", "Asia", "Industrial", 786, 0.4, -0.6],
  ["Acrylonitrile", "Chemicals", "Japan", "Asia", "Standard", 1700, 16.0, 9.8],
  ["Crude Palm Oil", "Energy", "Malaysia", "Asia", "RBD", 941, 1.4, -2.2],
  ["Potash", "Fertilizers", "Canada", "North America", "Standard MOP", 345, -1.2, -0.7],
  ["Titanium Dioxide", "Chemicals", "China", "Asia", "Rutile", 2150, 3.3, 2.9],
  ["PVC", "Polymers", "USA", "North America", "Suspension", 905, -0.8, -1.9],
];

/** The first 6 entries are on the user's plan, the rest are premium (locked). */
export const PRODUCTS: Product[] = seeds.map(([name, category, region, continent, grade, price, momPct, qoqPct], i) => ({
  id: `p${i + 1}`,
  slug: slugify(name),
  name,
  category,
  region,
  continent,
  grade,
  unit: name === "LNG" ? "MMBtu" : "MT",
  price,
  momPct,
  qoqPct,
  locked: i >= 6,
}));

export function findProduct(slug: string | undefined): Product {
  return PRODUCTS.find((p) => p.slug === slug) ?? PRODUCTS[1]!;
}
