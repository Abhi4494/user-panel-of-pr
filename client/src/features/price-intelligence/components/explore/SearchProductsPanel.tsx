import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Factory, Globe, Grid2x2, Package, Search, Tag, X, type LucideIcon } from "lucide-react";
import { Button, RadioGroup, RadioGroupItem, Skeleton, cn } from "@procure-resource/ui";
import type { CatalogueProduct } from "@/features/price-intelligence/data/catalogue";
import { paths } from "@/features/price-intelligence/lib/paths";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";
import { RequestProductDialog } from "@/features/price-intelligence/components/account/RequestProductDialog";
import { Notice } from "@/features/price-intelligence/components/common/Notice";
import { listProductGrades, listProductLocations, searchCatalogue, type PanelChoice } from "@/features/price-intelligence/services/priceIntelligence";

/** Same threshold as the reference app: shorter text does not narrow the lists. */
const MIN_QUERY = 3;
/** Most series the Compare chart draws (one colour each). */
export const MAX_COMPARE = 6;

interface Option {
  value: string;
  label: string;
  /** Number of matching products under this option (shown while a search is active). */
  count?: number;
}

/** Distinct values of `key` over `rows`, in first-seen order, each with how many rows carry it. */
function tally(rows: CatalogueProduct[], key: (p: CatalogueProduct) => string): Option[] {
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(key(row), (counts.get(key(row)) ?? 0) + 1);
  return [...counts].sort(([a], [b]) => a.localeCompare(b)).map(([value, count]) => ({ value, label: value, count }));
}

interface ColumnProps {
  title: string;
  icon: LucideIcon;
  options: Option[];
  value: string | null;
  onChange: (value: string) => void;
  /** Shown while the column has nothing to list yet, e.g. "Select a product first". */
  empty: string;
  loading?: boolean;
  showCounts?: boolean;
}

/** One step of the cascade: a single-choice list of white rows on a pale-purple column. */
function Column({ title, icon: Icon, options, value, onChange, empty, loading, showCounts }: ColumnProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="flex max-h-88 min-h-0 min-w-0 flex-col gap-3 rounded-2xl bg-brand-subtle px-3.5 py-4 lg:max-h-none">
      <header className="flex items-center justify-between gap-2">
        {/* Type values follow the reference app's columns: title 11/700 uppercase (0.025em), count 10/600, options 12/400. */}
        <h3 id={headingId} className="flex items-center gap-2 text-[11px] font-bold uppercase leading-normal tracking-wide text-ink">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white" aria-hidden>
            <Icon className="size-4" />
          </span>
          {title}
        </h3>
        {options.length > 0 && <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold leading-normal text-ink-muted">{options.length}</span>}
      </header>

      {options.length === 0 ? (
        loading ? (
          <div className="grid gap-1" aria-hidden>
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-10 rounded-lg bg-white/60" />
            ))}
          </div>
        ) : (
          <p className="px-1 pt-6 text-center text-xs text-ink-muted">{empty}</p>
        )
      ) : (
        <RadioGroup aria-labelledby={headingId} value={value ?? ""} onValueChange={onChange} className="pi-scroll min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-1 overflow-y-auto overflow-x-hidden pr-1">
          {options.map((o) => {
            const selected = o.value === value;
            return (
              <label
                key={o.value}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-lg border-2 border-transparent bg-white/60 p-2 text-xs text-ink transition-colors hover:bg-white",
                  selected && "border-brand bg-white",
                )}
              >
                <span className="relative grid size-5 shrink-0 place-items-center">
                  <RadioGroupItem
                    value={o.value}
                    className="h-5 w-5 border-[1.5px] border-strong bg-white data-[state=checked]:border-brand data-[state=checked]:bg-brand [&_svg]:hidden"
                  />
                  {selected && <Check className="pointer-events-none absolute size-3 text-white" aria-hidden />}
                </span>
                <span className="min-w-0 flex-1 wrap-break-word leading-tight">{o.label}</span>
                {showCounts && o.count !== undefined && <span className="text-[11px] text-ink-muted">{o.count}</span>}
              </label>
            );
          })}
        </RadioGroup>
      )}
    </section>
  );
}

/** One product + location (+ grade) picked in compare mode. */
export interface PanelSelection {
  slug: string;
  name: string;
  productId: number;
  location: string;
  locationLabel: string;
  locationId?: number;
  grade: string | null;
}

/** Compare mode: the panel collects several selections ("Add product") instead of opening one product page. */
export interface PanelCompare {
  added: PanelSelection[];
  onAdd: (selection: PanelSelection) => void;
  onRemove: (selection: PanelSelection) => void;
  /** "View result": the products added so far. */
  onViewResult: (selections: PanelSelection[]) => void;
}

interface SearchProductsPanelProps {
  /** Compare mode (the Compare tab); without it the panel opens a product's price trend. */
  compare?: PanelCompare;
  /** Close the panel. Everything typed or chosen in it is discarded: it is mounted only while open. */
  onClose: () => void;
  /** Text filter already applied on the page (?q=): the search field starts with it. */
  initialText?: string;
}

/**
 * "Search Products" panel. It takes the place of the Explore page's filters and product grid, like the search panel
 * of the reference app: in the page under the top bar, no overlay, closed with the red X beside the search field or
 * with Esc. Content follows the Figma frame "Search Products · Drawer": Industry > Sub category > Product > Location >
 * Grade, one choice per column; each choice fills the next column. Typing at least MIN_QUERY characters narrows every
 * column to the products whose name matches. View Result opens that product's price trend at the chosen location and
 * grade.
 */
export function SearchProductsPanel({ onClose, initialText, compare }: SearchProductsPanelProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();

  const [text, setText] = useState(initialText ?? "");
  const [industry, setIndustry] = useState<string | null>(null);
  const [subCategory, setSubCategory] = useState<string | null>(null);
  const [slug, setSlug] = useState<string | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const [grade, setGrade] = useState<string | null>(null);

  // Focus the search field on open, and close on Esc wherever the focus is.
  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      // Not while an input method is composing text (Esc cancels the composition), nor when something else handled it.
      if (e.key === "Escape" && !e.isComposing && !e.defaultPrevented) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const query = text.trim().length >= MIN_QUERY ? text.trim() : "";
  const searching = query !== "";

  const found = useAsync(() => searchCatalogue(query), [query]);
  const matches = useMemo(() => found.data ?? [], [found.data]);

  // Results carry the key they were fetched for, so a slow answer for a product that is no longer chosen is ignored.
  const chosen = useMemo(() => matches.find((p) => p.slug === slug), [matches, slug]);
  // A product the user is not subscribed to is requested instead of opened: every location it is tracked in is offered.
  const requesting = chosen?.locked === true;
  const locationsFetch = useAsync(async () => (slug ? { slug, items: await listProductLocations(slug, requesting) } : undefined), [slug, requesting]);
  const gradesFetch = useAsync(async () => (slug && location ? { key: `${slug}|${location}`, items: await listProductGrades(slug, location) } : undefined), [slug, location]);
  const locations = useMemo<PanelChoice[]>(() => (slug && locationsFetch.data?.slug === slug ? locationsFetch.data.items : []), [slug, locationsFetch.data]);
  const gradesReady = !!slug && !!location && gradesFetch.data?.key === `${slug}|${location}`;
  const grades = useMemo<PanelChoice[]>(() => (gradesReady ? gradesFetch.data!.items : []), [gradesReady, gradesFetch.data]);
  // No grades defined for this product and location (none exist yet): the Grade step is skipped.
  const noGrades = gradesReady && grades.length === 0;
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestDone, setRequestDone] = useState("");

  // A list with a single entry is chosen for the user, as in the reference app.
  useEffect(() => {
    if (!location && locations.length === 1) setLocation(locations[0]!.value);
  }, [location, locations]);
  useEffect(() => {
    if (!grade && grades.length === 1) setGrade(grades[0]!.value);
  }, [grade, grades]);

  const industries = useMemo(() => tally(matches, (p) => p.industry), [matches]);
  const subCategories = useMemo(
    () => (industry || searching ? tally(matches.filter((p) => !industry || p.industry === industry), (p) => p.subCategory) : []),
    [matches, industry, searching],
  );
  const products = useMemo(
    () => (subCategory || searching ? matches.filter((p) => (!industry || p.industry === industry) && (!subCategory || p.subCategory === subCategory)) : []),
    [matches, industry, subCategory, searching],
  );
  const productOptions: Option[] = products.map((p) => ({ value: p.slug, label: p.name }));
  const locationOptions: Option[] = locations;
  const gradeOptions: Option[] = grades;
  const listsProducts = searching || subCategory !== null;
  const canView = requesting ? slug !== null : slug !== null && location !== null && (grade !== null || noGrades);
  const matchLabel = `${products.length} ${products.length === 1 ? "match" : "matches"}`;
  // While a new search is loading the lists still show the previous results: they stay visible but cannot be chosen from,
  // and the match count is hidden because it would belong to the previous search.
  const busy = found.loading;
  const noMatches = searching && !busy && !found.error && matches.length === 0;

  // A search that leaves a single industry (or a single sub category in it) chooses it for the user, like a single location.
  useEffect(() => {
    if (!searching || busy || found.error) return;
    if (!industry && industries.length === 1) setIndustry(industries[0]!.value);
  }, [searching, busy, found.error, industry, industries]);
  useEffect(() => {
    if (!searching || busy || found.error) return;
    if (!subCategory && (industry || industries.length === 1) && subCategories.length === 1) setSubCategory(subCategories[0]!.value);
  }, [searching, busy, found.error, industry, industries.length, subCategory, subCategories]);

  const pickIndustry = (v: string) => {
    if (busy) return;
    setIndustry(v);
    setSubCategory(null);
    setSlug(null);
    setLocation(null);
    setGrade(null);
  };
  const pickSubCategory = (v: string) => {
    if (busy) return;
    setSubCategory(v);
    setSlug(null);
    setLocation(null);
    setGrade(null);
  };
  const pickProduct = (v: string) => {
    if (busy) return;
    setSlug(v);
    setLocation(null);
    setGrade(null);
  };
  const pickLocation = (v: string) => {
    setLocation(v);
    setGrade(null);
  };

  const clearChoices = () => {
    setRequestDone("");
    setIndustry(null);
    setSubCategory(null);
    setSlug(null);
    setLocation(null);
    setGrade(null);
  };
  const changeText = (v: string) => {
    setText(v);
    clearChoices();
  };
  const clearAll = () => {
    compare?.added.forEach(compare.onRemove);
    changeText("");
    inputRef.current?.focus();
  };

  /** The choice in the columns as a selection, once product, location (and grade) are complete. */
  const pending = (): PanelSelection | null => {
    if (!chosen || requesting || !slug || !location || !canView) return null;
    const loc = locations.find((l) => l.value === location);
    return { slug, name: chosen.name, productId: Number(chosen.id) || 0, location, locationLabel: loc?.label ?? location, locationId: loc?.id, grade };
  };
  const sameSelection = (a: PanelSelection, b: PanelSelection) => a.slug === b.slug && a.location === b.location && a.grade === b.grade;
  const addProduct = () => {
    const sel = pending();
    if (!sel || !compare) return;
    if (!compare.added.some((a) => sameSelection(a, sel))) compare.onAdd(sel);
    setSlug(null);
    setLocation(null);
    setGrade(null);
  };
  const viewCompare = () => {
    if (compare && compare.added.length > 0) compare.onViewResult(compare.added);
  };

  const viewResult = () => {
    if (requesting) {
      setRequestOpen(true);
      return;
    }
    if (!slug || !location || !canView) return;
    onClose();
    navigate(paths.product(slug, { location, grade: grade ?? undefined }));
  };

  return (
    <section aria-labelledby={titleId} className="pi-panel pi-card flex flex-col overflow-hidden rounded-2xl">
      {/* The panel replaces the page title while it is open: this heading keeps the five column headings below a parent. */}
      <h2 id={titleId} className="sr-only">
        Search products
      </h2>
      <div className="flex items-center gap-2 px-4 pt-3">
        {/* Sized like the reference app's field: one input (13px text, 8px vertical padding, about 37px tall) with the icon and the
            hint laid over its left and right padding. */}
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand" aria-hidden />
          <input
            ref={inputRef}
            type="text"
            role="searchbox"
            aria-label="Search by product name"
            value={text}
            onChange={(e) => changeText(e.target.value)}
            placeholder="Search products..."
            autoComplete="off"
            className="block w-full min-w-0 rounded-xl border border-divider bg-surface-muted py-2 pl-9 pr-28 text-[13px] leading-normal text-ink placeholder:text-ink-placeholder focus:border-brand focus:outline-hidden focus:ring-2 focus:ring-brand/20"
          />
          {listsProducts ? (
            !busy && <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-lavender px-3 py-0.5 text-xs font-semibold text-brand">{matchLabel}</span>
          ) : (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-ink-muted">Type {MIN_QUERY}+ chars</span>
          )}
        </div>
        <button
          type="button"
          aria-label="Close search"
          onClick={onClose}
          className="shrink-0 rounded-lg p-1.5 text-red-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-red-500/40"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {listsProducts && !busy ? matchLabel : ""}
      </p>

      <div aria-busy={busy} className={cn("grid flex-1 grid-cols-1 gap-3 p-3 sm:grid-cols-2 lg:h-[clamp(26rem,calc(100vh-12.5rem),42rem)] lg:flex-none lg:grid-cols-5 lg:grid-rows-[minmax(0,1fr)] lg:overflow-hidden", busy && "pointer-events-none opacity-70")}>
        <Column
          title="Industries"
          icon={Factory}
          options={industries}
          value={industry}
          onChange={pickIndustry}
          empty={found.error ? "Could not load products" : noMatches ? "No products match" : "No industries"}
          loading={busy}
          showCounts={searching}
        />
        <Column title="Sub categories" icon={Grid2x2} options={subCategories} value={subCategory} onChange={pickSubCategory} empty={noMatches ? "No products match" : "Select an industry first"} showCounts={searching} />
        <Column
          title="Products"
          icon={Package}
          options={productOptions}
          value={slug}
          onChange={pickProduct}
          empty={noMatches ? "No products match" : industry ? "Select a sub category first" : "Select an industry first"}
        />
        <Column
          title="Locations"
          icon={Globe}
          options={locationOptions}
          value={location}
          onChange={pickLocation}
          empty={locationsFetch.error ? "Could not load locations" : slug ? (requesting ? "No locations are listed for this product. You can still request it." : "You have no active location for this product.") : "Select a product first"}
          loading={slug !== null && locationsFetch.loading}
        />
        <Column
          title="Grade"
          icon={Tag}
          options={gradeOptions}
          value={grade}
          onChange={setGrade}
          empty={gradesFetch.error ? "Could not load grades" : noGrades ? "No grades for this product" : "Select a location first"}
          loading={location !== null && gradesFetch.loading}
        />
      </div>

      {compare && compare.added.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 px-4 py-2.5 text-xs">
          <span className="font-semibold text-ink-muted">Added ({compare.added.length}):</span>
          {compare.added.map((a) => (
            <span key={`${a.slug}|${a.location}|${a.grade ?? ""}`} className="inline-flex items-center gap-1.5 rounded-full border border-divider bg-white py-1 pl-2.5 pr-1.5 text-ink">
              {a.name} · {a.locationLabel}
              {a.grade ? ` · ${a.grade}` : ""}
              <button type="button" aria-label={`Remove ${a.name} · ${a.locationLabel}`} onClick={() => compare.onRemove(a)} className="grid size-4 place-items-center rounded-full text-ink-muted hover:bg-surface-muted hover:text-red-600">
                <X className="size-3" aria-hidden />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between border-t border-gray-100 px-4 py-2.5">
        <Button variant="outline" size="sm" className="h-8 border-red-700 px-4 font-medium text-red-700 hover:bg-red-50 hover:text-red-700" onClick={clearAll}>
          Clear All
        </Button>
        <div className="flex items-center gap-3">
          {requestDone && <Notice kind="success">{requestDone}</Notice>}
          {compare ? (
            <>
              <Button variant="outline" size="sm" className="border-brand/40 px-4 font-medium text-brand hover:bg-lavender hover:text-brand-deep" disabled={pending() === null || compare.added.length >= MAX_COMPARE} onClick={addProduct}>
                Add product
              </Button>
              <Button size="sm" className="px-5 font-semibold" disabled={compare.added.length === 0} onClick={viewCompare}>
                View result
              </Button>
            </>
          ) : (
            <Button size="sm" className="px-5 font-semibold" disabled={!canView} onClick={viewResult}>
              {requesting ? "Request Access" : "View Result"}
            </Button>
          )}
        </div>
      </div>
      {chosen && (
        <RequestProductDialog
          open={requestOpen}
          onOpenChange={setRequestOpen}
          onRaised={setRequestDone}
          initialProduct={{ id: Number(chosen.id), name: chosen.name }}
          initialLocation={locations.find((x) => x.value === location && x.id) ? { id: locations.find((x) => x.value === location)!.id!, name: locations.find((x) => x.value === location)!.label } : undefined}
        />
      )}
    </section>
  );
}
