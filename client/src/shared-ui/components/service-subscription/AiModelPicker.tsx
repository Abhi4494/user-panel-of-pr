import * as React from "react";
import { Plus, X } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";
import { Badge } from "@/shared-ui/components/ui/badge";
import { Button } from "@/shared-ui/components/ui/button";
import { Combobox } from "@/shared-ui/components/ui/combobox";

import type { ModelOption, ModelRef } from "./types";

export interface AiModelPickerProps {
  label: string;
  value: ModelRef[];
  options: ModelOption[];
  onChange: (value: ModelRef[]) => void;
  disabled?: boolean;
}

const key = (m: { provider: string; model: string }) => `${m.provider}/${m.model}`;

/** (provider, model) picker → chip list, sourced from a model option catalog. */
export function AiModelPicker({ label, value, options, onChange, disabled = false }: AiModelPickerProps) {
  const [pick, setPick] = React.useState<string | null>(null);
  const taken = new Set(value.map(key));
  const available = options
    .filter((m) => !taken.has(key(m)))
    .map((m) => ({ label: m.label || m.model, value: key(m) }));

  const add = () => {
    if (!pick || taken.has(pick)) return;
    const [provider, ...rest] = pick.split("/");
    const model = rest.join("/");
    if (provider && model) onChange([...value, { provider, model }]);
    setPick(null);
  };

  const remove = (m: ModelRef) =>
    onChange(value.filter((x) => !(x.provider === m.provider && x.model === m.model)));

  return (
    <div className="space-y-2 rounded-md border bg-background p-3">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{label}</span>
        <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
          {value.length} model{value.length === 1 ? "" : "s"}
        </Badge>
      </div>
      {!disabled && (
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <Combobox
              options={available}
              value={pick}
              onChange={setPick}
              placeholder={
                options.length === 0
                  ? "No models in catalog"
                  : available.length === 0
                    ? "All models added"
                    : "Pick a (provider, model)…"
              }
              disabled={options.length === 0 || available.length === 0}
            />
          </div>
          <Button size="sm" className="h-10 shrink-0" onClick={add} disabled={!pick}>
            <Plus className="mr-1 h-4 w-4" />Add
          </Button>
        </div>
      )}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((m) => {
            const meta = options.find((c) => c.provider === m.provider && c.model === m.model);
            return (
              <span
                key={key(m)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border bg-muted/40 px-2 py-0.5 text-xs",
                )}
              >
                <span className="text-muted-foreground">{m.provider}</span>
                {meta?.label || m.model}
                {!disabled && (
                  <button
                    type="button"
                    className="text-red-600 hover:text-red-700"
                    aria-label={`Remove ${meta?.label || m.model}`}
                    onClick={() => remove(m)}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}
      {disabled && value.length === 0 && (
        <p className="text-xs text-muted-foreground">No models granted.</p>
      )}
    </div>
  );
}
