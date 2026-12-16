import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Pencil, RotateCcw, Search, Trash2 } from "lucide-react";
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
} from "@procure-resource/ui";
import { buildSparkline } from "@/data/series";
import type { WorkspaceItem } from "@/data/content";
import { listWorkspaces } from "@/services/priceIntelligence";
import { useAsync } from "@/lib/useAsync";
import { paths } from "@/lib/paths";
import { Sparkline } from "@/components/common/Sparkline";
import { PageNav } from "@/components/common/PageNav";
import { PageTitle } from "@/components/common/PageTitle";

const SORTS = ["Created (newest)", "Created (oldest)", "Name A–Z"];

function WorkspaceCard({ item, onDelete }: { item: WorkspaceItem; onDelete: (id: string) => void }) {
  return (
    <article className="pi-card flex flex-col gap-3 p-4">
      <div>
        <h3 className="text-sm font-bold text-ink">{item.name}</h3>
        <p className="text-xs text-ink-muted">
          {item.products.length} products · {item.basis}
        </p>
      </div>
      <ul className="flex flex-wrap gap-1.5">
        {item.products.map((p) => (
          <li key={p} className="rounded-full bg-lavender px-2 py-0.5 text-[11px] font-medium text-brand-deep">
            {p}
          </li>
        ))}
      </ul>
      <div className="rounded-lg border border-dashed border-divider p-2">
        <Sparkline values={buildSparkline(item.seed, item.base, 16, 0.12)} height={64} />
      </div>
      <div className="mt-auto flex items-center gap-2">
        <Button asChild size="sm">
          <Link to={paths.compare}>
            View <ArrowUpRight aria-hidden />
          </Link>
        </Button>
        <Button variant="outline" size="icon" className="ml-auto size-8" aria-label={`Edit ${item.name}`}>
          <Pencil />
        </Button>
        <Button variant="outline" size="icon" className="size-8 border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${item.name}`} onClick={() => onDelete(item.id)}>
          <Trash2 />
        </Button>
      </div>
    </article>
  );
}

export function MySpacePage() {
  const { data, loading } = useAsync(listWorkspaces, []);
  const [removed, setRemoved] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [product, setProduct] = useState("all");
  const [sort, setSort] = useState(SORTS[0]!);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const allProducts = useMemo(() => [...new Set((data ?? []).flatMap((w) => w.products))].sort(), [data]);
  const items = useMemo(() => {
    let rows = (data ?? []).filter((w) => !removed.includes(w.id));
    if (search.trim()) rows = rows.filter((w) => w.name.toLowerCase().includes(search.toLowerCase()));
    if (product !== "all") rows = rows.filter((w) => w.products.includes(product));
    if (sort === "Name A–Z") rows = [...rows].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "Created (oldest)") rows = [...rows].reverse();
    return rows;
  }, [data, removed, search, product, sort]);

  const reset = () => {
    setSearch("");
    setProduct("all");
    setSort(SORTS[0]!);
    setPage(1);
  };

  return (
    <div className="w-full p-4 sm:p-6">
      <PageTitle title="My Space" subtitle="Your saved dashboards and product comparisons" />
      <div className="pi-card mb-4 flex flex-wrap items-center gap-3 p-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search saved workspaces..."
            aria-label="Search saved workspaces"
            className="h-10 w-full rounded-lg border border-divider bg-white pl-9 pr-3 text-sm focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
          />
        </div>
        <Select value={product} onValueChange={(v) => { setProduct(v); setPage(1); }}>
          <SelectTrigger className="h-10 w-44" aria-label="Product filter"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All products</SelectItem>
            {allProducts.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="h-10 w-48" aria-label="Sort"><SelectValue /></SelectTrigger>
          <SelectContent>{SORTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
        <Button variant="outline" className="ml-auto text-red-500 hover:bg-red-50 hover:text-red-600" onClick={reset}>
          <RotateCcw aria-hidden /> Reset
        </Button>
      </div>

      <section className="pi-card p-4" aria-label="Saved workspaces">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {loading && !data
            ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[280px] rounded-xl" />)
            : items.slice((page - 1) * pageSize, page * pageSize).map((w) => <WorkspaceCard key={w.id} item={w} onDelete={(id) => setRemoved((r) => [...r, id])} />)}
        </div>
        {!loading && items.length === 0 && (
          <p className="py-10 text-center text-sm text-ink-muted">No saved workspaces yet. Compare products and choose “Save to My Workspace”.</p>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-3">
          <p className="text-xs text-ink-muted">Showing {items.length ? 1 : 0}–{Math.min(page * pageSize, items.length)} of {items.length}</p>
          <PageNav page={page} totalPages={Math.max(1, Math.ceil(items.length / pageSize))} onChange={setPage} />
        </div>
      </section>
    </div>
  );
}
