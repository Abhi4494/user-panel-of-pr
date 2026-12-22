import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Pencil, RotateCcw, Search, Trash2 } from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
} from "@procure-resource/ui";
import { SERIES_COLORS, deleteSavedGraph, basketMom, getSavedSeries, listSavedGraphs, type SavedGraph } from "@/features/price-intelligence/services/savedGraphs";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";
import { paths } from "@/features/price-intelligence/lib/paths";
import { PriceChart } from "@/features/price-intelligence/components/common/PriceChart";
import { DeltaBadge } from "@/features/price-intelligence/components/common/DeltaBadge";
import { PageNav } from "@/features/price-intelligence/components/common/PageNav";
import { PageTitle } from "@/features/price-intelligence/components/common/PageTitle";
import { Notice } from "@/features/price-intelligence/components/common/Notice";

const PAGE_SIZES = ["6", "12", "24", "48"];
const SORTS = ["Created (newest)", "Created (oldest)", "Name A–Z"];

/** "Product · Location" of one series: what the chip and the legend say. */
const chipOf = (x: SavedGraph["series"][number]) => [x.productName, x.locationName].filter(Boolean).join(" · ");

/** A saved view opens on the Compare tab with its products loaded (as in staging). */
const viewHref = (g: SavedGraph) => paths.compareSaved(g.id);

function GraphCard({ item, onDelete }: { item: SavedGraph; onDelete: (g: SavedGraph) => void }) {
  const preview = useAsync(() => getSavedSeries(item), [item.id]);
  const series = (preview.data ?? []).filter((x) => x.points.length > 0);
  const mom = preview.data ? basketMom(preview.data) : null;
  return (
    <article className="pi-card flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-ink" title={item.title}>{item.title}</h3>
          <p className="truncate text-xs text-ink-muted">
            {item.series.length} {item.series.length === 1 ? "product" : "products"} · Basket MoM
          </p>
        </div>
        {mom !== null && <DeltaBadge value={mom} mode="price" suffix="" className="shrink-0" />}
      </div>
      <ul className="flex max-h-18 flex-wrap gap-1.5 overflow-hidden">
        {item.series.map((x, i) => (
          <li key={`${x.slug}-${x.locationShortName}-${i}`} className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-divider px-2.5 py-0.5 text-[11px] font-medium text-ink" title={chipOf(x)}>
            <span className="size-2 shrink-0 rounded-full" style={{ background: SERIES_COLORS[i % SERIES_COLORS.length] }} aria-hidden />
            <span className="truncate">{chipOf(x)}</span>
          </li>
        ))}
      </ul>
      <div className="h-[180px] w-full min-w-0">
        {series.length > 0 ? (
          <PriceChart series={series} height={180} currency={item.currency} />
        ) : (
          <p className="grid h-full place-items-center text-xs text-ink-muted">{preview.loading ? "Loading..." : "Preview not available"}</p>
        )}
      </div>
      <div className="mt-auto flex items-center gap-2 border-t border-divider pt-3">
        <Button asChild size="sm">
          <Link to={viewHref(item)}>
            View <ArrowUpRight aria-hidden />
          </Link>
        </Button>
        <Button asChild variant="outline" size="icon" className="ml-auto size-8">
          <Link to={viewHref(item)} aria-label={`Open ${item.title}`} title="Open the workspace to review it">
            <Pencil />
          </Link>
        </Button>
        <Button variant="outline" size="icon" className="size-8 border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${item.title}`} onClick={() => onDelete(item)}>
          <Trash2 />
        </Button>
      </div>
    </article>
  );
}

export function MySpacePage() {
  const { data, loading, error } = useAsync(listSavedGraphs, []);
  const [removed, setRemoved] = useState<number[]>([]);
  const [toDelete, setToDelete] = useState<SavedGraph | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [search, setSearch] = useState("");
  const [product, setProduct] = useState("all");
  const [location, setLocation] = useState("all");
  const [sort, setSort] = useState(SORTS[0]!);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  const allProducts = useMemo(() => [...new Set((data ?? []).flatMap((g) => g.series.map((s) => s.productName)).filter(Boolean))].sort(), [data]);
  const allLocations = useMemo(() => [...new Set((data ?? []).flatMap((g) => g.series.map((s) => s.locationName)).filter(Boolean))].sort(), [data]);
  const items = useMemo(() => {
    let rows = (data ?? []).filter((g) => !removed.includes(g.id));
    const q = search.trim().toLowerCase();
    if (q) rows = rows.filter((g) => `${g.title} ${g.description} ${g.series.map((s) => s.productName).join(" ")}`.toLowerCase().includes(q));
    if (product !== "all") rows = rows.filter((g) => g.series.some((s) => s.productName === product));
    if (location !== "all") rows = rows.filter((g) => g.series.some((s) => s.locationName === location));
    // The API returns newest first.
    if (sort === "Name A–Z") rows = [...rows].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "Created (oldest)") rows = [...rows].reverse();
    return rows;
  }, [data, removed, search, product, location, sort]);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteSavedGraph(toDelete.id);
      setRemoved((r) => [...r, toDelete.id]);
      setMessage({ kind: "success", text: `"${toDelete.title}" was deleted.` });
      setToDelete(null);
    } catch {
      setMessage({ kind: "error", text: "We could not delete this graph right now. Please try again." });
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const reset = () => {
    setSearch("");
    setProduct("all");
    setLocation("all");
    setSort(SORTS[0]!);
    setPage(1);
  };

  return (
    <div className="w-full p-4 sm:p-6">
      <PageTitle title="My Space" subtitle="Your saved dashboards and product comparisons" />
      {message && <Notice kind={message.kind} className="mb-3">{message.text}</Notice>}
      <div className="pi-card mb-4 flex flex-wrap items-center gap-3 p-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search saved workspaces..."
            aria-label="Search saved graphs"
            className="h-10 w-full rounded-lg border border-divider bg-white pl-9 pr-3 text-sm focus-visible:border-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/20"
          />
        </div>
        <Select value={product} onValueChange={(v) => { setProduct(v); setPage(1); }}>
          <SelectTrigger className="h-10 w-44" aria-label="Product filter"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All products</SelectItem>
            {allProducts.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={location} onValueChange={(v) => { setLocation(v); setPage(1); }}>
          <SelectTrigger className="h-10 w-44" aria-label="Location filter"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All locations</SelectItem>
            {allLocations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
        {/* Provision: grades are not stored yet (see listProductGrades); the filter is here, disabled, until they are. */}
        <Select value="all" disabled>
          <SelectTrigger className="h-10 w-48" aria-label="Grade / Specification filter"><SelectValue placeholder="Grade / Specification" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Grade / Specification</SelectItem></SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="h-10 w-48" aria-label="Sort"><SelectValue /></SelectTrigger>
          <SelectContent>{SORTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
        <Button variant="outline" className="ml-auto text-red-500 hover:bg-red-50 hover:text-red-600" onClick={reset}>
          <RotateCcw aria-hidden /> Reset
        </Button>
      </div>

      <section className="pi-card p-4" aria-label="Saved graphs">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {loading && !data
            ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[280px] rounded-xl" />)
            : items.slice((page - 1) * pageSize, page * pageSize).map((g) => <GraphCard key={g.id} item={g} onDelete={setToDelete} />)}
        </div>
        {error && !data && <p className="py-10 text-center text-sm text-red-700" role="alert">We could not load your saved graphs right now. Please try again.</p>}
        {!loading && !error && items.length === 0 && (
          <p className="py-10 text-center text-sm text-ink-muted">{(data ?? []).length ? "No saved graph matches these filters." : "No saved workspaces yet. Compare products and choose “Save to My Workspace” to keep a view here."}</p>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-3">
          <div className="flex items-center gap-3">
            <p className="text-xs text-ink-muted" aria-live="polite">Showing {items.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, items.length)} of {items.length}</p>
            <Select value={String(pageSize)} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
              <SelectTrigger className="h-9 w-28" aria-label="Graphs per page"><SelectValue /></SelectTrigger>
              <SelectContent>{PAGE_SIZES.map((n) => <SelectItem key={n} value={n}>{n} / page</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <PageNav page={page} totalPages={Math.max(1, Math.ceil(items.length / pageSize))} onChange={setPage} />
        </div>
      </section>
      <Dialog open={toDelete !== null} onOpenChange={(open) => !open && !deleting && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this graph?</DialogTitle>
            <DialogDescription>“{toDelete?.title}” will be removed from My Space. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)} disabled={deleting}>Cancel</Button>
            <Button className="bg-red-600 text-white hover:bg-red-700" onClick={confirmDelete} disabled={deleting}>{deleting ? "Deleting..." : "Delete"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
