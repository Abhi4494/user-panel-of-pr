import { PRODUCTS, findProduct, type Product } from "@/features/price-intelligence/data/products";

/** One row of the Search Products panel: a product placed in the Industry > Sub category tree. */
export interface CatalogueProduct {
  /** The product id (the API's ProductID), used to send a subscription request. */
  id: string;
  slug: string;
  name: string;
  industry: string;
  subCategory: string;
  /** Not on the user's plan: listed, but it cannot be opened. */
  locked: boolean;
}

/** Industry and sub category of each mock product (the real API returns both together with the product). */
const TREE: Record<string, [industry: string, subCategory: string]> = {
  "1-2-cobalt-sulfate-heptahydrate": ["Chemical", "Inorganic Salts and Compounds"],
  styrene: ["Chemical", "Basic Organic Chemical"],
  polystyrene: ["Polymer", "Commodity Polymers"],
  ethylbenzene: ["Chemical", "Basic Organic Chemical"],
  benzene: ["Chemical", "Basic Organic Chemical"],
  xylene: ["Chemical", "Basic Organic Chemical"],
  toluene: ["Chemical", "Basic Organic Chemical"],
  ethylene: ["Energy", "Petrochemical Feedstocks"],
  hdpe: ["Polymer", "Polyolefins"],
  lldpe: ["Polymer", "Polyolefins"],
  polypropylene: ["Polymer", "Polyolefins"],
  lng: ["Energy", "Gas and LNG"],
  naphtha: ["Energy", "Petrochemical Feedstocks"],
  methanol: ["Chemical", "Basic Organic Chemical"],
  urea: ["Agro Commodity", "Fertilizers"],
  ammonia: ["Agro Commodity", "Fertilizers"],
  "phosphoric-acid": ["Agro Commodity", "Fertilizers"],
  "caustic-soda": ["Chemical", "Inorganic Salts and Compounds"],
  "acetic-acid": ["Chemical", "Basic Organic Chemical"],
  acrylonitrile: ["Chemical", "Basic Organic Chemical"],
  "crude-palm-oil": ["Agro Commodity", "Vegetable Oils"],
  potash: ["Agro Commodity", "Fertilizers"],
  "titanium-dioxide": ["Chemical", "Specialty Chemical"],
  pvc: ["Polymer", "Commodity Polymers"],
};

export const CATALOGUE: CatalogueProduct[] = PRODUCTS.map((p) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  industry: TREE[p.slug]?.[0] ?? "Chemical",
  subCategory: TREE[p.slug]?.[1] ?? "Other",
  locked: p.locked,
}));

/** Products whose name contains `q` (case-insensitive); an empty `q` returns the whole catalogue. */
export function matchCatalogue(q: string): CatalogueProduct[] {
  const needle = q.trim().toLowerCase();
  return CATALOGUE.filter((p) => !needle || p.name.toLowerCase().includes(needle));
}

const LOCATION_POOL = ["NW Europe", "China", "India", "USA", "SEA", "Japan", "US Gulf"];
const GRADE_POOL = ["Standard", "Industrial", "99%", "Technical"];

/** Small stable hash, so the mock locations and grades are the same on every render and reload. */
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Locations a product is priced in: its own region first, then up to two more. */
export function locationsFor(product: Product): string[] {
  const more = LOCATION_POOL.filter((l) => l !== product.region && hash(`${product.slug}|${l}`) % 3 === 0).slice(0, 2);
  return [product.region, ...more];
}

/** Grades / specifications a product is priced in at one location: its own grade first, then at most one more. */
export function gradesFor(product: Product, location: string): string[] {
  const more = GRADE_POOL.filter((g) => g !== product.grade && hash(`${product.slug}|${location}|${g}`) % 4 === 0).slice(0, 1);
  return [product.grade, ...more];
}

export const locationsOf = (slug: string) => locationsFor(findProduct(slug));
export const gradesOf = (slug: string, location: string) => gradesFor(findProduct(slug), location);
