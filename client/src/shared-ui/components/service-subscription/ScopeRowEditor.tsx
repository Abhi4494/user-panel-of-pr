import { useEffect } from "react";
import { Plus, X } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";
import { Button } from "@/shared-ui/components/ui/button";
import { Label } from "@/shared-ui/components/ui/label";
import { Combobox } from "@/shared-ui/components/ui/combobox";
import { MultiSelect } from "@/shared-ui/components/ui/multi-select";
import { DatePicker } from "@/shared-ui/components/ui/date-picker";

import type { ScopeRow, ServiceSubscriptionEditorOptions } from "./types";

const HELP = "text-xs text-muted-foreground";

const toISO = (d?: Date): string | null =>
  d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : null;
const parseISO = (s?: string | null): Date | undefined => (s ? new Date(`${s}T00:00:00`) : undefined);

// Access-window preset: start = yesterday, end = yesterday + N months (both ISO).
function accessPreset(months: number): { accessFrom: string | null; accessTo: string | null } {
  const start = new Date();
  start.setDate(start.getDate() - 1);
  const end = new Date(start);
  end.setMonth(end.getMonth() + months);
  return { accessFrom: toISO(start), accessTo: toISO(end) };
}

// A data window is not an access window. Access runs forward from today, so one
// row of "+N months" covers it. A data window spans BOTH directions — how far
// back the history goes and how far forward it stays valid — so its two ends are
// set independently and either can still be typed by hand.
const DATA_PRESETS: ReadonlyArray<readonly [string, number]> = [
  ["3M", 3],
  ["6M", 6],
  ["1Y", 12],
  ["3Y", 36],
  ["5Y", 60],
  ["10Y", 120],
];

/** today ± months, as ISO. */
function shiftedISO(months: number): string | null {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return toISO(d);
}

const ACCESS_PRESETS: ReadonlyArray<readonly [string, number]> = [
  ["1M", 1],
  ["3M", 3],
  ["6M", 6],
  ["1Y", 12],
  ["3Y", 36],
  ["5Y", 60],
];

const toOptions = (xs: string[]) => xs.map((x) => ({ label: x, value: x }));

const newRowId = (): string =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `row-${Date.now()}-${Math.round(Math.random() * 1e6)}`;

export const newScopeRow = (): ScopeRow => ({
  id: newRowId(),
  tradeFlow: "",
  materials: [],
  countries: [],
  fromDate: null,
  toDate: null,
  accessFrom: null,
  accessTo: null,
});

export interface ScopeRowsEditorProps {
  rows: ScopeRow[];
  onChange: (next: ScopeRow[]) => void;
  options: ServiceSubscriptionEditorOptions;
  disabled?: boolean;
}

/** The full "Data scope" block: header + Add-row + the list of rows. */
export function ScopeRowsEditor({ rows, onChange, options, disabled = false }: ScopeRowsEditorProps) {
  const { tradeFlows, materialsForFlow, countriesForMaterials, isFlowLoading, dataWindowForFlow } = options;

  const updRow = (ri: number, patch: Partial<ScopeRow>) =>
    onChange(rows.map((x, j) => (j === ri ? { ...x, ...patch } : x)));
  const removeRow = (ri: number) => onChange(rows.filter((_, j) => j !== ri));

  // Default the DATA window to the flow's real [min, max] available dates once a
  // flow is picked and its date range has loaded (the catalog resolves async).
  // Only fills a blank pair, so admin edits are preserved.
  useEffect(() => {
    if (disabled || !dataWindowForFlow) return;
    let changed = false;
    const next = rows.map((r) => {
      if (r.tradeFlow && r.fromDate == null && r.toDate == null) {
        const w = dataWindowForFlow(r.tradeFlow);
        if (w) {
          changed = true;
          return { ...r, fromDate: w.min, toDate: w.max };
        }
      }
      return r;
    });
    if (changed) onChange(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, options, disabled]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <Label>Data scope (trade flow · materials · countries · dates)</Label>
        {!disabled && (
          <Button variant="outline" size="sm" onClick={() => onChange([...rows, newScopeRow()])}>
            <Plus className="mr-1 h-3.5 w-3.5" />Add row
          </Button>
        )}
      </div>

      {rows.length === 0 ? (
        <p className={cn(HELP, "mt-2")}>
          {disabled ? "No data rows." : "No data rows yet — add a row to grant data access."}
        </p>
      ) : (
        <div className="mt-2 space-y-2">
          {rows.map((r, ri) => {
            const flowLoading = !!r.tradeFlow && (isFlowLoading?.(r.tradeFlow) ?? false);
            const flowMaterials = r.tradeFlow ? materialsForFlow(r.tradeFlow) : [];
            const matCountries = r.materials.length ? countriesForMaterials(r.tradeFlow, r.materials) : [];

            const materialsDisabled = disabled || !r.tradeFlow || flowLoading;
            const materialHint = !r.tradeFlow ? "Pick a flow first" : flowLoading ? "Loading…" : "Materials";
            const countriesDisabled = disabled || !r.tradeFlow || flowLoading || !r.materials.length;
            const countryHint = !r.tradeFlow
              ? "Pick a flow first"
              : flowLoading
                ? "Loading…"
                : !r.materials.length
                  ? "Pick a material first"
                  : "Countries";

            return (
              <div key={r.id} className="space-y-2 rounded-md border bg-background p-3">
                <div className="grid grid-cols-1 items-start gap-2 lg:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)_28px]">
                  <Combobox
                    options={toOptions(tradeFlows.map((f) => f.value))}
                    value={r.tradeFlow || null}
                    onChange={(v) =>
                      updRow(ri, { tradeFlow: v, materials: [], countries: [], fromDate: null, toDate: null })
                    }
                    placeholder="Flow"
                    disabled={disabled}
                  />

                  <div className="space-y-1">
                    <MultiSelect
                      options={toOptions(flowMaterials)}
                      value={r.materials}
                      onChange={(v) =>
                        updRow(ri, { materials: v, countries: countriesForMaterials(r.tradeFlow, v) })
                      }
                      placeholder={materialHint}
                      disabled={materialsDisabled}
                    />
                    {!disabled && (
                      <div className="flex gap-3 text-[11px]">
                        <button
                          type="button"
                          className="text-primary hover:underline disabled:opacity-40"
                          disabled={!flowMaterials.length}
                          onClick={() =>
                            updRow(ri, {
                              materials: flowMaterials,
                              countries: countriesForMaterials(r.tradeFlow, flowMaterials),
                            })
                          }
                        >
                          All ({flowMaterials.length})
                        </button>
                        <button
                          type="button"
                          className="text-muted-foreground hover:underline disabled:opacity-40"
                          disabled={!r.materials.length}
                          onClick={() => updRow(ri, { materials: [], countries: [] })}
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <MultiSelect
                      options={toOptions(matCountries)}
                      value={r.countries}
                      onChange={(v) => updRow(ri, { countries: v })}
                      placeholder={countryHint}
                      disabled={countriesDisabled}
                    />
                    {!disabled && (
                      <div className="flex gap-3 text-[11px]">
                        <button
                          type="button"
                          className="text-primary hover:underline disabled:opacity-40"
                          disabled={!matCountries.length}
                          onClick={() => updRow(ri, { countries: matCountries })}
                        >
                          All ({matCountries.length})
                        </button>
                        <button
                          type="button"
                          className="text-muted-foreground hover:underline disabled:opacity-40"
                          disabled={!r.countries.length}
                          onClick={() => updRow(ri, { countries: [] })}
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  {!disabled && (
                    <button
                      type="button"
                      className="self-center justify-self-center text-red-600 hover:text-red-700"
                      onClick={() => removeRow(ri)}
                      aria-label="Remove row"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Data window — historical trade data
                    </span>
                    <div className="mt-1 flex items-center gap-1.5">
                      <DatePicker
                        value={parseISO(r.fromDate)}
                        onChange={(d) => updRow(ri, { fromDate: toISO(d) })}
                        placeholder="From"
                        disabled={disabled}
                      />
                      <span className="text-muted-foreground">→</span>
                      <DatePicker
                        value={parseISO(r.toDate)}
                        onChange={(d) => updRow(ri, { toDate: toISO(d) })}
                        placeholder="To"
                        disabled={disabled}
                      />
                    </div>
                    {!disabled && (
                      <div className="mt-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="w-12 text-[11px] text-muted-foreground">Past:</span>
                          {DATA_PRESETS.map(([label, months]) => (
                            <button
                              key={`p${label}`}
                              type="button"
                              className="rounded border border-border px-1.5 py-0.5 text-[11px] text-primary hover:bg-muted"
                              onClick={() => updRow(ri, { fromDate: shiftedISO(-months) })}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="w-12 text-[11px] text-muted-foreground">Future:</span>
                          <button
                            type="button"
                            className="rounded border border-border px-1.5 py-0.5 text-[11px] text-primary hover:bg-muted"
                            onClick={() => updRow(ri, { toDate: shiftedISO(0) })}
                          >
                            Today
                          </button>
                          {DATA_PRESETS.map(([label, months]) => (
                            <button
                              key={`f${label}`}
                              type="button"
                              className="rounded border border-border px-1.5 py-0.5 text-[11px] text-primary hover:bg-muted"
                              onClick={() => updRow(ri, { toDate: shiftedISO(months) })}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Access window — until users can view
                    </span>
                    <div className="mt-1 flex items-center gap-1.5">
                      <DatePicker
                        value={parseISO(r.accessFrom)}
                        onChange={(d) => updRow(ri, { accessFrom: toISO(d) })}
                        placeholder="From"
                        disabled={disabled}
                      />
                      <span className="text-muted-foreground">→</span>
                      <DatePicker
                        value={parseISO(r.accessTo)}
                        onChange={(d) => updRow(ri, { accessTo: toISO(d) })}
                        placeholder="To"
                        disabled={disabled}
                      />
                    </div>
                    {!disabled && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-muted-foreground">Quick:</span>
                        {ACCESS_PRESETS.map(([label, months]) => (
                          <button
                            key={label}
                            type="button"
                            className="rounded border border-border px-1.5 py-0.5 text-[11px] text-primary hover:bg-muted"
                            onClick={() => updRow(ri, accessPreset(months))}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
