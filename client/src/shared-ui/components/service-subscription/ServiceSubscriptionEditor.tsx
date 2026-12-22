import { Check, Pencil } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";
import { Button } from "@/shared-ui/components/ui/button";
import { Input } from "@/shared-ui/components/ui/input";
import { Label } from "@/shared-ui/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared-ui/components/ui/select";

import { AiModelPicker } from "./AiModelPicker";
import { PageAccessGrid } from "./PageAccessGrid";
import { ScopeRowsEditor } from "./ScopeRowEditor";
import type { ServiceSubscriptionEditorProps, ServiceSubscriptionValue } from "./types";

const FIELD = "space-y-1";
const HELP = "text-xs text-muted-foreground";

/** Whether a given field can be edited, honoring readOnly + per-field gating. */
function fieldEditable(
  field: keyof ServiceSubscriptionValue,
  readOnly: boolean,
  editable?: ServiceSubscriptionEditorProps["editable"],
): boolean {
  if (readOnly) return false;
  if (editable && editable[field] === false) return false;
  return true;
}

/**
 * ServiceSubscriptionEditor — presentational editor for a single service
 * subscription (service · name · page access · data-scope rows · AI model scopes
 * · token budget). Pure: all options + value + change handling come via props;
 * no fetch/router/state-store imports. Mount it in onboarding, Billing, and the
 * Procure360 admin panel.
 */
export function ServiceSubscriptionEditor({
  value,
  onChange,
  readOnly = false,
  editable,
  hidden,
  options,
  className,
  title,
  onClose,
}: ServiceSubscriptionEditorProps) {
  const patch = (p: Partial<ServiceSubscriptionValue>) => onChange({ ...value, ...p });

  const serviceEditable = fieldEditable("service", readOnly, editable);
  const nameEditable = fieldEditable("name", readOnly, editable);
  const pagesEditable = fieldEditable("pages", readOnly, editable);
  const scopeEditable = fieldEditable("scopeRows", readOnly, editable);
  const metricEditable = fieldEditable("metricModels", readOnly, editable);
  const chatbotEditable = fieldEditable("chatbotModels", readOnly, editable);
  const tokenEditable = fieldEditable("tokenBudget", readOnly, editable);

  const serviceLabel =
    options.services.find((s) => s.value === value.service)?.label ?? value.service;

  return (
    <div className={cn("space-y-4 rounded-lg border bg-muted/20 p-4", className)}>
      <div className="flex items-center gap-2 text-sm font-medium">
        <Pencil className="h-4 w-4 text-muted-foreground" />
        {title ?? `Editing: ${value.name || "new subscription"}`}
      </div>

      {(!hidden?.service || !hidden?.name) && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {!hidden?.service && (
            <div className={FIELD}>
              <Label>Service</Label>
              {serviceEditable ? (
                <Select value={value.service} onValueChange={(v) => patch({ service: v })}>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={options.services.length ? "Select a service" : "No registered services"}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {options.services.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input value={serviceLabel} disabled readOnly />
              )}
            </div>
          )}
          {!hidden?.name && (
            <div className={FIELD}>
              <Label>Subscription name</Label>
              <Input
                value={value.name}
                onChange={(e) => patch({ name: e.target.value })}
                placeholder="e.g. Acme Procurement — Q2 2026"
                disabled={!nameEditable}
                readOnly={!nameEditable}
              />
            </div>
          )}
        </div>
      )}

      <PageAccessGrid
        pages={options.pages}
        value={value.pages}
        onChange={(pages) => patch({ pages })}
        disabled={!pagesEditable}
      />

      <ScopeRowsEditor
        rows={value.scopeRows}
        onChange={(scopeRows) => patch({ scopeRows })}
        options={options}
        disabled={!scopeEditable}
      />

      {!hidden?.models && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <AiModelPicker
            label="Metric Summarizer models"
            value={value.metricModels}
            options={options.metricModelOptions}
            onChange={(metricModels) => patch({ metricModels })}
            disabled={!metricEditable}
          />
          <AiModelPicker
            label="Chatbot (Inrity) models"
            value={value.chatbotModels}
            options={options.chatbotModelOptions}
            onChange={(chatbotModels) => patch({ chatbotModels })}
            disabled={!chatbotEditable}
          />
        </div>
      )}

      {!hidden?.tokenBudget && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className={FIELD}>
            <Label>Monthly token budget</Label>
            <Input
              type="number"
              min="0"
              value={value.tokenBudget ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                patch({ tokenBudget: raw === "" ? null : Number(raw) });
              }}
              placeholder="e.g. 5000000"
              disabled={!tokenEditable}
              readOnly={!tokenEditable}
            />
            <p className={HELP}>Validity dates are set per team subscription.</p>
          </div>
        </div>
      )}

      {onClose && (
        <div className="flex justify-end border-t pt-3">
          <Button size="sm" onClick={onClose}>
            <Check className="mr-1.5 h-4 w-4" />Done
          </Button>
        </div>
      )}
    </div>
  );
}
