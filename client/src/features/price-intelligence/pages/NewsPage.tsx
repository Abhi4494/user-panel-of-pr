import { useMemo, useState } from "react";
import { Bookmark, Download, Layers, Newspaper, Package } from "lucide-react";
import { Button, Skeleton } from "@procure-resource/ui";
import { cn } from "@procure-resource/ui";
import type { Story } from "@/features/price-intelligence/data/content";
import { listStories } from "@/features/price-intelligence/services/priceIntelligence";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";
import { Chip } from "@/features/price-intelligence/components/common/Chip";
import { PageNav } from "@/features/price-intelligence/components/common/PageNav";
import { PageTitle } from "@/features/price-intelligence/components/common/PageTitle";
import { RangeToggle } from "@/features/price-intelligence/components/common/RangeToggle";
import type { Range } from "@/features/price-intelligence/data/series";

const PAGE_SIZE = 8;
const FILTERS = ["All", "Chemicals", "Polymers", "Energy", "Fertilizers"] as const;

function Stat({ icon: Icon, label, value, sub }: { icon: typeof Newspaper; label: string; value: string; sub: string }) {
  return (
    <div className="pi-card p-4">
      <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
        <Icon className="size-4 text-brand" aria-hidden /> {label}
      </p>
      <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
      <p className="text-xs text-ink-muted">{sub}</p>
    </div>
  );
}

function StoryCard({ story, onToggle }: { story: Story; onToggle: (id: string) => void }) {
  return (
    <article className="pi-card flex flex-col gap-2 border-t-2 border-t-brand/60 p-3.5">
      <div className="flex items-center justify-between">
        <span className="rounded bg-lavender px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-brand-deep">{story.category}</span>
        <button
          type="button"
          aria-pressed={story.bookmarked}
          aria-label={story.bookmarked ? "Remove bookmark" : "Bookmark story"}
          onClick={() => onToggle(story.id)}
          className="grid size-7 place-items-center rounded-md text-ink-muted hover:bg-surface-muted"
        >
          <Bookmark className={cn("size-4", story.bookmarked && "fill-red-500 text-red-500")} />
        </button>
      </div>
      <h3 className="text-sm font-semibold leading-snug text-ink">{story.title}</h3>
      <p className="mt-auto text-[11px] text-ink-muted">
        {story.author} · {story.date}
      </p>
    </article>
  );
}

export function NewsPage() {
  const { data, loading } = useAsync(listStories, []);
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [range, setRange] = useState<Range>("6M");
  const [page, setPage] = useState(1);

  const stories = useMemo(
    () =>
      (data ?? [])
        .map((s) => ({ ...s, bookmarked: bookmarks[s.id] ?? s.bookmarked }))
        .filter((s) => filter === "All" || s.category === filter.toUpperCase()),
    [data, bookmarks, filter],
  );
  const totalPages = Math.max(1, Math.ceil(stories.length / PAGE_SIZE));
  const pageItems = stories.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="w-full p-4 sm:p-6">
      <PageTitle
        title="Newsroom"
        actions={
          <>
            <Button variant="outline" size="sm" className="border-brand/40 text-brand hover:bg-lavender hover:text-brand-deep">Last 24h</Button>
            <Button variant="outline" size="sm" className="border-brand/40 text-brand hover:bg-lavender hover:text-brand-deep">Editorial</Button>
            <Button size="sm"><Download aria-hidden /> Export</Button>
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Newspaper} label="Events" value="18,088" sub="Last 12 months" />
        <Stat icon={Layers} label="Stories" value="17,616" sub="Corroborated clusters" />
        <Stat icon={Package} label="Products covered" value="720" sub="Distinct products" />
        <div className="pi-card p-4">
          <p className="text-xs font-medium text-ink-muted">Severity mix</p>
          <div className="mt-3 flex h-2 overflow-hidden rounded-full" role="img" aria-label="5337 high, 8864 medium, 3887 low">
            <span className="bg-red-500" style={{ width: "30%" }} />
            <span className="bg-amber-400" style={{ width: "50%" }} />
            <span className="bg-gray-300" style={{ width: "20%" }} />
          </div>
          <p className="mt-2 flex flex-wrap gap-x-3 text-[11px] text-ink-muted">
            <span><span className="mr-1 inline-block size-1.5 rounded-full bg-red-500" />5337 high</span>
            <span><span className="mr-1 inline-block size-1.5 rounded-full bg-amber-400" />8864 medium</span>
            <span><span className="mr-1 inline-block size-1.5 rounded-full bg-gray-300" />3887 low</span>
          </p>
        </div>
      </div>

      <div className="pi-card mb-4 flex flex-wrap items-center gap-2 p-3">
        {FILTERS.map((f) => (
          <Chip key={f} active={filter === f} onClick={() => { setFilter(f); setPage(1); }}>
            {f}
          </Chip>
        ))}
        <RangeToggle value={range} onChange={setRange} className="ml-auto" />
      </div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">
          Latest stories <span className="ml-1 rounded-full bg-lavender px-2 py-0.5 text-[11px] font-medium text-brand-deep">{stories.length} stories</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {loading && !data
          ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
          : pageItems.map((s) => <StoryCard key={s.id} story={s} onToggle={(id) => setBookmarks((b) => ({ ...b, [id]: !(b[id] ?? s.bookmarked) }))} />)}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink-muted">
          Showing {stories.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, stories.length)} of {stories.length}
        </p>
        <PageNav page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}
