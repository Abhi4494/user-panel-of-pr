// @procure-resource/ui — Service Subscription editor contract.
//
// A presentational, callback-driven editor for a SINGLE service subscription.
// It owns NO data fetching: every option list + the value + the change handler
// are supplied by the consumer (onboarding wizard, Billing, the Procure360 admin
// panel). Mirrors the inline SubEditor from platform-web's OnboardWizard, lifted
// into the shared library so all three call sites render the same control.

/** A (provider, model) reference for an AI model scope (Metric Summarizer / Inrity). */
export interface ModelRef {
  provider: string;
  model: string;
}

/**
 * One data-scope row = (trade flow · materials · countries · two date windows).
 * Both materials and countries are multi-select; the saga later expands the
 * material × country grid.
 *  - data window  (fromDate → toDate): which historical trade data is queryable
 *  - access window (accessFrom → accessTo): until when users may view this row
 * Dates are ISO yyyy-MM-dd strings, or null when unset.
 */
export interface ScopeRow {
  id: string;
  tradeFlow: string;
  materials: string[];
  countries: string[];
  fromDate: string | null;
  toDate: string | null;
  accessFrom: string | null;
  accessTo: string | null;
}

/** The full value of one service subscription the editor reads and writes. */
export interface ServiceSubscriptionValue {
  id: string;
  service: string;
  name: string;
  pages: string[];
  scopeRows: ScopeRow[];
  /** Metric Summarizer model scope — (provider, model) pairs. */
  metricModels: ModelRef[];
  /** Chatbot (Inrity) model scope — (provider, model) pairs. */
  chatbotModels: ModelRef[];
  /** Monthly token budget; null when unset. */
  tokenBudget: number | null;
}

/** A single (provider, model) option for the AI model pickers. */
export interface ModelOption {
  provider: string;
  model: string;
  /** Human label shown in the picker + chips; falls back to `model`. */
  label?: string;
}

/** Option sources + derivations the editor needs, all supplied by the consumer. */
export interface ServiceSubscriptionEditorOptions {
  services: { value: string; label: string }[];
  pages: { key: string; name: string }[];
  /** All materials available for the row's selected trade flow. */
  materialsForFlow: (tradeFlow: string) => string[];
  /** Reporting countries for the row's selected (flow, materials) — union over materials. */
  countriesForMaterials: (tradeFlow: string, materials: string[]) => string[];
  tradeFlows: { value: string; label: string }[];
  metricModelOptions: ModelOption[];
  chatbotModelOptions: ModelOption[];
  /** Optional: true while a flow's catalog is still loading (disables that row's pickers). */
  isFlowLoading?: (tradeFlow: string) => boolean;
  /** Optional: the real [min, max] available trade dates (ISO yyyy-MM-dd) for a flow,
   *  used to default a new row's data window. null = not loaded / no data. */
  dataWindowForFlow?: (tradeFlow: string) => { min: string; max: string } | null;
}

export interface ServiceSubscriptionEditorProps {
  value: ServiceSubscriptionValue;
  onChange: (next: ServiceSubscriptionValue) => void;
  /** Render values, disable all inputs. */
  readOnly?: boolean;
  /** Field-level role gating; omit = all editable. A `false` value disables that field. */
  editable?: Partial<Record<keyof ServiceSubscriptionValue, boolean>>;
  /** Field-level visibility; omit = show all. A `true` value removes that field entirely. */
  hidden?: Partial<Record<"service" | "name" | "tokenBudget" | "models", boolean>>;
  options: ServiceSubscriptionEditorOptions;
  className?: string;
  /** Optional header label override. Defaults to the subscription name. */
  title?: string;
  /** Optional "Done" callback — renders a Done button in the footer when provided. */
  onClose?: () => void;
}
