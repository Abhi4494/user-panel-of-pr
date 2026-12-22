import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, PackagePlus, Phone, Search } from "lucide-react";
import { Button, Skeleton, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, cn } from "@procure-resource/ui";
import { PageNav } from "@/features/price-intelligence/components/common/PageNav";
import { Notice } from "@/features/price-intelligence/components/common/Notice";
import { RequestProductDialog } from "@/features/price-intelligence/components/account/RequestProductDialog";
import { inputClass } from "@/features/price-intelligence/components/common/Field";
import { paths } from "@/features/price-intelligence/lib/paths";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";
import { useCurrentUser } from "@/features/price-intelligence/lib/UserContext";
import { getMySubscriptionRequests, getMySubscriptions, getSubscriptionSummary } from "@/features/price-intelligence/services/account";

const SALES_EMAIL = "sales@procurementresource.com";
const SALES_PHONE = "+1-415-325-5166";
const PAGE_SIZES = [20, 50, 100];

const day = (iso: string) => {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? "" : new Date(t).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
};

const count = (n: number) => n.toLocaleString("en-US");

/** Whole days from today to `iso` (negative once it has passed). */
const daysUntil = (iso: string) => Math.ceil((Date.parse(iso) - Date.now()) / 86_400_000);

function Stat({ label, value, tone, sub }: { label: string; value: string; tone: "active" | "expired"; sub: string }) {
  return (
    <div className={cn("rounded-xl border p-4", tone === "active" ? "border-emerald-200 bg-success-subtle/60" : "border-red-100 bg-red-50/60")}>
      <p className="pi-eyebrow">{label}</p>
      <p className={cn("mt-1 text-3xl font-bold tabular-nums", tone === "active" ? "text-emerald-700" : "text-red-700")}>{value}</p>
      <p className="text-xs text-ink-muted">{sub}</p>
    </div>
  );
}

function Pill({ tone, children }: { tone: "active" | "expired" | "info"; children: string }) {
  const tones = { active: "bg-success-subtle text-emerald-700", expired: "bg-red-50 text-red-700", info: "bg-lavender text-brand-deep" };
  return <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone])}>{children}</span>;
}

function PageSizeSelect({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink-muted">
      Show
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className={cn(inputClass(), "h-9 w-auto px-2")}>
        {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
      entries
    </label>
  );
}

function ListSkeleton() {
  return <div aria-busy="true" className="space-y-2"><Skeleton className="h-10 rounded-lg" /><Skeleton className="h-10 rounded-lg" /><Skeleton className="h-10 rounded-lg" /></div>;
}

function SubscribedList() {
  const [size, setSize] = useState(PAGE_SIZES[0]!);
  const [page, setPage] = useState(1);
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");

  // Wait a moment after typing before asking the API; a new search starts on page 1.
  useEffect(() => {
    const timer = setTimeout(() => { setSearch(typed.trim()); setPage(1); }, 350);
    return () => clearTimeout(timer);
  }, [typed]);

  const list = useAsync(() => getMySubscriptions(page, size, search), [page, size, search]);
  const busy = list.loading || typed.trim() !== search;
  const totalPages = Math.max(1, Math.ceil((list.data?.total ?? 0) / size));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageSizeSelect value={size} onChange={(n) => { setSize(n); setPage(1); }} />
        <label className="relative w-full max-w-xs">
          <span className="sr-only">Search subscriptions</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
          <input type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Search product, active or expired" className={cn(inputClass(), "h-9 pl-9")} />
        </label>
      </div>

      <div className="mt-4" aria-busy={busy}>
        {list.error ? (
          <Notice kind="error">We couldn't load your subscriptions right now.</Notice>
        ) : !list.data ? (
          <ListSkeleton />
        ) : list.data.items.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink-muted">
            {search ? "We couldn't find any matching results. Please try different search terms." : "You have no subscriptions yet. Use “Request a product” to ask for some."}
          </p>
        ) : (
          <div className={cn("overflow-hidden rounded-xl border border-divider transition-opacity", busy && "opacity-60")}>
            <Table>
              <TableHeader className="bg-surface-muted">
                <TableRow>
                  {["Product", "Location", "Status", "Start date", "Expiry date"].map((h) => <TableHead key={h} className="pi-eyebrow h-10 whitespace-nowrap">{h}</TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.data.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      {item.slug ? <Link to={paths.product(item.slug)} className="font-semibold text-ink hover:text-brand hover:underline">{item.productName}</Link> : <span className="font-semibold text-ink">{item.productName}</span>}
                      {item.categoryName && <span className="block text-xs text-ink-muted">{item.categoryName}</span>}
                    </TableCell>
                    <TableCell className="text-ink-muted">{item.locationName}</TableCell>
                    <TableCell>
                      <Pill tone={item.isActive ? "active" : "expired"}>{item.isActive ? "Active" : "Expired"}</Pill>
                      {item.isActive && daysUntil(item.endDate) <= 30 && daysUntil(item.endDate) >= 0 && <span className="mt-0.5 block text-[11px] font-medium text-amber-600">Ends in {daysUntil(item.endDate)} day{daysUntil(item.endDate) === 1 ? "" : "s"}</span>}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-ink-muted">{day(item.startDate)}</TableCell>
                    <TableCell className="whitespace-nowrap text-ink-muted">{day(item.endDate)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
      {list.data && list.data.total > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-ink-muted">{list.data.total} subscription{list.data.total === 1 ? "" : "s"}</p>
          <PageNav page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      )}
    </div>
  );
}

function RequestsList({ version }: { version: number }) {
  const [size, setSize] = useState(PAGE_SIZES[0]!);
  const [page, setPage] = useState(1);

  // A new request is added at the top: go back to the first page to show it.
  useEffect(() => setPage(1), [version]);

  const list = useAsync(() => getMySubscriptionRequests(page, size), [version, page, size]);
  const totalPages = Math.max(1, Math.ceil((list.data?.total ?? 0) / size));

  if (list.error) return <Notice kind="error">We couldn't load your requests right now.</Notice>;
  if (!list.data) return <ListSkeleton />;
  if (list.data.total === 0) return <p className="py-10 text-center text-sm text-ink-muted">You have not raised any subscription requests yet.</p>;
  return (
    <div aria-busy={list.loading}>
      <PageSizeSelect value={size} onChange={(n) => { setSize(n); setPage(1); }} />
      <div className={cn("mt-4 overflow-hidden rounded-xl border border-divider transition-opacity", list.loading && "opacity-60")}>
        <Table>
          <TableHeader className="bg-surface-muted">
            <TableRow>{["Message", "Status", "Request date"].map((h) => <TableHead key={h} className="pi-eyebrow h-10 whitespace-nowrap">{h}</TableHead>)}</TableRow>
          </TableHeader>
          <TableBody>
            {list.data.items.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="whitespace-pre-line text-ink">{r.message}</TableCell>
                <TableCell><Pill tone="info">{r.statusLabel}</Pill></TableCell>
                <TableCell className="whitespace-nowrap text-ink-muted">{day(r.createdDate)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="mt-4 flex justify-end"><PageNav page={page} totalPages={totalPages} onChange={setPage} /></div>
    </div>
  );
}

/** Manage Subscription: how many are active / expired, request new products, and the Subscribed / Pending lists. */
export function ManageSubscriptionPage() {
  const { user } = useCurrentUser();
  const summary = useAsync(getSubscriptionSummary, []);
  const [tab, setTab] = useState<"subscribed" | "requests">("subscribed");
  const [version, setVersion] = useState(0);
  const [dialog, setDialog] = useState(false);
  const [sent, setSent] = useState("");

  const active = summary.data?.activeCount ?? 0;
  const expired = summary.data?.expiredCount ?? 0;
  const waiting = !summary.data && !summary.error;

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <section className="pi-card min-w-0 p-5" aria-label="Your subscriptions">
          <h2 className="text-lg font-bold text-brand-deep">Hi {user?.name ?? ""}</h2>
          <p className="mt-1 text-sm text-ink-muted">Here is where your subscriptions stand. Need more? Request products with the form, or contact us.</p>
          <div className="mt-4 grid grid-cols-2 gap-3" aria-busy={waiting}>
            <Stat label="Active" value={waiting ? "…" : count(active)} tone="active" sub={active === 1 ? "subscription" : "subscriptions"} />
            <Stat label="Expired" value={waiting ? "…" : count(expired)} tone="expired" sub={expired === 1 ? "subscription" : "subscriptions"} />
          </div>
          <div className="mt-4 flex items-center gap-3 border-t border-divider pt-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-lavender text-brand"><Mail className="size-5" aria-hidden /></span>
            <div className="min-w-0 text-sm text-ink">
              <a href={`mailto:${SALES_EMAIL}`} className="block truncate font-medium hover:underline">{SALES_EMAIL}</a>
              <a href={`tel:${SALES_PHONE}`} className="mt-0.5 inline-flex items-center gap-1.5 text-ink-muted hover:underline"><Phone className="size-3.5" aria-hidden />{SALES_PHONE}</a>
            </div>
          </div>
        </section>

        <section className="pi-card flex min-w-0 flex-col items-start bg-linear-to-br/srgb from-white to-lavender p-5" aria-label="Request for new products">
          <span className="grid size-10 place-items-center rounded-lg bg-white text-brand shadow-card"><PackagePlus className="size-5" aria-hidden /></span>
          <h2 className="mt-3 text-lg font-bold text-brand-deep">Request for new products</h2>
          <p className="mt-1 max-w-md text-sm text-ink-muted">Search the product you need and, if you like, a location. Our team will take it from there and get back to you.</p>
          <Button className="mt-auto" onClick={() => { setSent(""); setDialog(true); }}>Request a product</Button>
          {sent && <Notice kind="success" className="mt-3">{sent}</Notice>}
        </section>
      </div>

      <section className="pi-card min-w-0 p-5" aria-label="Subscription lists">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-brand-deep">Subscription Lists</h2>
          <div role="group" aria-label="Choose a list" className="inline-flex rounded-full bg-lavender p-0.5">
            {([["subscribed", "Subscribed"], ["requests", "Pending Requests"]] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={cn("rounded-full px-3.5 py-1 text-xs font-semibold", tab === id ? "bg-brand text-white" : "text-brand-deep")}>{label}</button>
            ))}
          </div>
        </div>
        <div className="mt-4">{tab === "subscribed" ? <SubscribedList /> : <RequestsList version={version} />}</div>
      </section>

      <RequestProductDialog open={dialog} onOpenChange={setDialog} onRaised={(message) => { setSent(message); setVersion((v) => v + 1); setTab("requests"); }} />
    </div>
  );
}
