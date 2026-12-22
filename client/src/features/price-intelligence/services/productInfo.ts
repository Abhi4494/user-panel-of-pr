import { escapeHtml, sanitizeHtml } from "@/features/price-intelligence/lib/sanitizeHtml";

/** One row of the "Product Details" table (`html` is already safe to render). */
export interface ProductInfoRow {
  label: string;
  html: string;
}

/** What the Chart Info dialog (the "i" button) shows. `before` / `after` are the description's safe HTML around the details table. */
export interface ProductInfo {
  name: string;
  category: string;
  subCategory: string;
  description: string;
  before: string;
  after: string;
  details: ProductInfoRow[];
}

const PLACEHOLDER = "{{PRICE_TREND_PRODUCT_DETAIL}}";
const MARKER = "@@PRODUCT_DETAILS@@";

type Row = Record<string, unknown>;
const asRow = (v: unknown): Row => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Row) : {});
const list = (v: unknown): Row[] => (Array.isArray(v) ? v.map(asRow) : []);
const asText = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).trim() : "");

const pairs = (rows: unknown): ProductInfoRow[] =>
  list(rows)
    .map((r) => ({ label: asText(r.key), html: escapeHtml(asText(r.value)) }))
    .filter((r) => r.label && r.html);

/**
 * The Chart Info of a product from `price-trend-product-data`, built like the old panel does:
 * `product.OtherDescription` is editor HTML holding `{{PRICE_TREND_PRODUCT_DETAIL}}` where the "<product> Product Details" table goes
 * (the table comes from `product.price_trend_product_detail`; without it the placeholder is just dropped).
 */
export function toProductInfo(data: Row, name: string): ProductInfo {
  const product = asRow(data.product);
  const detail = asRow(product.price_trend_product_detail);

  const rows: ProductInfoRow[] = [];
  const add = (label: string, html: string) => html && rows.push({ label, html });
  if (Object.keys(detail).length > 0) {
    add("Product Name", escapeHtml(name));
    add("HS CODE", escapeHtml(asText(detail.HSCode)));
    add("CAS Number", escapeHtml(asText(detail.CASNumber)));
    rows.push(...pairs(detail.product_other_info_one).slice(0, 1));
    add("Chemical Formula", sanitizeHtml(asText(detail.ChemicalFormula)));
    rows.push(...pairs(detail.product_other_info_one).slice(1));
    add("Molecular Weight", escapeHtml(asText(detail.MolecularWeight)));
    const regions = list(detail.country_region).map((r) => ({ key: asText(r.key), value: asText(r.value) })).filter((r) => r.key && r.value);
    add("Region/Countries Covered", regions.map((r) => `<strong>${escapeHtml(r.key)}:</strong> ${escapeHtml(r.value)}`).join("<br>"));
    rows.push(...pairs(detail.product_other_info_two));
  }

  const marked = asText(product.OtherDescription)
    .replace(new RegExp(`<(h\\d|p|div)\\b[^>]*>\\s*${PLACEHOLDER.replace(/[{}]/g, "\\$&")}\\s*</\\1>`, "i"), `<p>${MARKER}</p>`)
    .replace(PLACEHOLDER, `<p>${MARKER}</p>`);
  const [before = "", after = ""] = sanitizeHtml(marked).split(`<p>${MARKER}</p>`);

  return {
    name,
    category: asText(asRow(data.category).CategoryName),
    subCategory: asText(asRow(data.sub_category).CategoryName),
    description: asText(product.Description),
    before,
    after,
    details: rows,
  };
}
