import { useMemo, useState } from "react";
import { Info, X } from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from "@procure-resource/ui";
import type { Disruption, DisruptionType, Severity } from "@/data/content";
import { listDisruptions } from "@/services/priceIntelligence";
import { useAsync } from "@/lib/useAsync";
import { Chip } from "@/components/common/Chip";
import { PageTitle } from "@/components/common/PageTitle";
import { DotMap } from "@/components/disruption/DotMap";

const SEVERITIES: ("All" | Severity)[] = ["All", "Critical", "High", "Medium", "Low"];
const TYPES: ("All" | DisruptionType)[] = ["All", "Unplanned", "Planned"];

const severityText: Record<Severity, string> = { Critical: "text-red-600", High: "text-orange-600", Medium: "text-amber-600", Low: "text-gray-500" };
const statusPill: Record<Disruption["status"], string> = {
  Active: "bg-success-subtle text-emerald-700",
  Delayed: "bg-warning-subtle text-amber-700",
  Resolved: "bg-gray-100 text-gray-600",
};

const FACTORS = [
  { weight: 40, title: "Capacity as % of global supply", text: "Affected plant capacity as share of total global supply. Higher share, greater market impact." },
  { weight: 25, title: "Event type", text: "Unplanned outages have higher impact because markets have not priced in the supply loss." },
  { weight: 20, title: "Estimated duration", text: "Longer outages compound supply loss. Extended shutdowns deplete inventories." },
  { weight: 15, title: "Downstream chain effect", text: "A cracker outage cascades to PE, PP, EO, EG. Upstream events affect more products." },
];

function Tile({ label, value, sub, tint }: { label: string; value: number; sub: string; tint: string }) {
  return (
    <div className={cn("rounded-xl border border-divider p-3.5", tint)}>
      <p className="pi-eyebrow">{label}</p>
      <p className="mt-1 text-3xl font-bold text-ink">{value}</p>
      <p className="text-xs text-ink-muted">{sub}</p>
    </div>
  );
}

export function LiveDisruptionPage() {
  const { data, loading } = useAsync(listDisruptions, []);
  const [severity, setSeverity] = useState<"All" | Severity>("All");
  const [type, setType] = useState<"All" | DisruptionType>("All");
  const [view, setView] = useState<"table" | "map">("map");
  const [methodology, setMethodology] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>("d1");

  const all = useMemo(() => data ?? [], [data]);
  const rows = useMemo(() => all.filter((d) => (severity === "All" || d.severity === severity) && (type === "All" || d.type === type)), [all, severity, type]);
  const selected = rows.find((d) => d.id === selectedId) ?? null;
  const active = all.filter((d) => d.status === "Active");

  return (
    <div className="w-full p-4 sm:p-6">
      <PageTitle
        title="Market Disruptions"
        subtitle="Plant outages, turnarounds and supply events across regions"
        badge={<span className="rounded bg-error-subtle px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-red-600">● LIVE</span>}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="Active events" value={active.length} sub="across regions" tint="bg-white" />
        <Tile label="Critical" value={all.filter((d) => d.severity === "Critical").length} sub="unplanned shutdown" tint="bg-gradient-to-br from-red-50 to-white" />
        <Tile label="High severity" value={all.filter((d) => d.severity === "High").length} sub="major events" tint="bg-gradient-to-br from-orange-50 to-white" />
        <Tile label="Planned maint." value={all.filter((d) => d.type === "Planned").length} sub="turnarounds" tint="bg-gradient-to-br from-blue-50 to-white" />
      </div>

      <div className="pi-card mb-4 flex flex-wrap items-center gap-x-6 gap-y-3 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="pi-eyebrow mr-1">Severity</span>
          {SEVERITIES.map((s) => (
            <Chip key={s} active={severity === s} onClick={() => setSeverity(s)}>{s}</Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="pi-eyebrow mr-1">Type</span>
          {TYPES.map((t) => (
            <Chip key={t} active={type === t} onClick={() => setType(t)}>{t}</Chip>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" onClick={() => setMethodology(true)}>
            <Info aria-hidden /> View Methodology
          </Button>
          <div role="group" aria-label="View" className="inline-flex rounded-lg border border-divider bg-white p-0.5">
            {(["table", "map"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn("h-7 rounded-md px-3 text-xs font-medium capitalize", view === v ? "bg-lavender-strong text-brand-deep" : "text-ink-muted hover:text-ink")}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading && !data ? (
        <Skeleton className="h-[420px] rounded-xl" />
      ) : view === "map" ? (
        <section className="pi-card relative overflow-hidden bg-gradient-to-b from-white to-surface-muted p-4" aria-label="Disruption map">
          <DotMap items={rows} selectedId={selectedId} onSelect={setSelectedId} />
          {selected && (
            <div className="absolute bottom-4 right-4 w-[min(300px,calc(100%-2rem))] rounded-xl border border-divider bg-white p-3.5 shadow-pop" role="dialog" aria-label={`${selected.facility} details`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-ink">{selected.facility}</p>
                  <p className="text-[11px] text-ink-muted">{selected.country} · {selected.summary}</p>
                </div>
                <button type="button" aria-label="Close details" onClick={() => setSelectedId(null)} className="grid size-6 place-items-center rounded text-ink-muted hover:bg-surface-muted">
                  <X className="size-3.5" />
                </button>
              </div>
              <span className={cn("mt-2 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase", severityText[selected.severity], "bg-surface-muted")}>{selected.severity} impact</span>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {[["Type", selected.type], ["Product", selected.product], ["Capacity", `${selected.volumeKtpa}K t/y`], ["Status", selected.status]].map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-surface-muted px-2.5 py-1.5">
                    <dt className="pi-eyebrow">{k}</dt>
                    <dd className="font-semibold text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[11px] text-ink-muted">Duration: <strong className="text-ink">{selected.daysLeft} days remaining</strong></p>
            </div>
          )}
        </section>
      ) : (
        <section className="pi-card overflow-x-auto" aria-label="Disruption table">
          <Table>
            <TableHeader>
              <TableRow>
                {["Facility", "Country", "Product", "Type", "Severity", "Volume", "Status"].map((h) => (
                  <TableHead key={h} className="pi-eyebrow">{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium text-ink">{d.facility}</TableCell>
                  <TableCell className="text-ink-muted">{d.country}</TableCell>
                  <TableCell>{d.product}</TableCell>
                  <TableCell className="text-ink-muted">{d.type}</TableCell>
                  <TableCell className={cn("font-semibold", severityText[d.severity])}>{d.severity}</TableCell>
                  <TableCell>{d.volumeKtpa} kt/yr</TableCell>
                  <TableCell><span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", statusPill[d.status])}>{d.status}</span></TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-sm text-ink-muted">No disruptions match these filters.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </section>
      )}

      <Dialog open={methodology} onOpenChange={setMethodology}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Impact Assessment Methodology</DialogTitle>
            <DialogDescription>
              Each plant disruption is assessed using a multi-factor scoring model. The severity level reflects the combined effect of capacity loss, event type, duration, and downstream chain effects.
            </DialogDescription>
          </DialogHeader>
          <p className="pi-eyebrow">Scoring factors</p>
          <ul className="divide-y divide-divider rounded-lg border border-divider">
            {FACTORS.map((f) => (
              <li key={f.title} className="flex gap-4 p-3">
                <span className="w-12 shrink-0 text-xl font-bold text-ink">{f.weight}%</span>
                <div>
                  <p className="text-sm font-semibold text-ink">{f.title}</p>
                  <p className="text-xs text-ink-muted">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
