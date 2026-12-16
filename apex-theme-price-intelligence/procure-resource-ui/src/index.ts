// @procure-resource/ui — public API
// Token stylesheet (brand tokens + shadcn bridge). Bundled into dist/ui.css.
import "./styles.css";

// ── Utilities ──
export { cn } from "./lib/utils";
export { formatDate } from "./lib/format";

// ── Primitives (restored shadcn base, brand-colored via tokens) ──
export { Button, buttonVariants } from "./components/ui/button";
export type { ButtonProps } from "./components/ui/button";

export { Badge, badgeVariants } from "./components/ui/badge";
export type { BadgeProps } from "./components/ui/badge";

export { Input } from "./components/ui/input";
export type { InputProps } from "./components/ui/input";

export { Label } from "./components/ui/label";

export {
  Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent,
} from "./components/ui/card";

export {
  Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel,
  SelectItem, SelectSeparator, SelectScrollUpButton, SelectScrollDownButton,
} from "./components/ui/select";

export { Separator } from "./components/ui/separator";
export { Skeleton } from "./components/ui/skeleton";
export { Combobox } from "./components/ui/combobox";
export type { ComboboxOption, ComboboxProps } from "./components/ui/combobox";

export {
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
} from "./components/ui/tooltip";

export {
  Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption,
} from "./components/ui/table";

export { Tabs, TabsList, TabsTrigger, TabsContent } from "./components/ui/tabs";

export {
  Dialog, DialogPortal, DialogOverlay, DialogClose, DialogTrigger, DialogContent,
  DialogHeader, DialogFooter, DialogTitle, DialogDescription,
} from "./components/ui/dialog";

export {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuCheckboxItem, DropdownMenuRadioItem, DropdownMenuLabel, DropdownMenuSeparator,
  DropdownMenuShortcut, DropdownMenuGroup, DropdownMenuPortal, DropdownMenuSub,
  DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuRadioGroup,
} from "./components/ui/dropdown-menu";

// ── Net-new (consistent shadcn contract) ──
export { Checkbox } from "./components/ui/checkbox";
export { RadioGroup, RadioGroupItem } from "./components/ui/radio-group";
export { Switch } from "./components/ui/switch";

export { FormField } from "./components/ui/form-field";
export type { FormFieldProps } from "./components/ui/form-field";

export { SettingsList, SettingsListItem } from "./components/ui/settings-list";

export { SegmentedControl } from "./components/ui/segmented-control";
export type { SegmentedControlProps } from "./components/ui/segmented-control";

export { Pagination } from "./components/ui/pagination";
export type { PaginationProps } from "./components/ui/pagination";

export { MultiSelect } from "./components/ui/multi-select";
export type { MultiSelectOption, MultiSelectProps } from "./components/ui/multi-select";

export { SearchBox } from "./components/ui/search-box";
export type { SearchBoxProps } from "./components/ui/search-box";

export { FilterGroup } from "./components/ui/filter-group";
export type { FilterGroupProps } from "./components/ui/filter-group";

export { DatePicker, DateRangePicker } from "./components/ui/date-picker";
export type { DatePickerProps, DateRangePickerProps } from "./components/ui/date-picker";

export { TimePicker } from "./components/ui/time-picker";
export type { TimePickerProps } from "./components/ui/time-picker";

export { MonthYearRangePicker } from "./components/ui/month-year-range-picker";
export type { MonthYear, MonthYearRangePickerProps } from "./components/ui/month-year-range-picker";

// ── Data display ──
export { DataTable } from "./components/data-display/DataTable";
export type {
  DataTableProps, DataTableColumn, DataTablePagination, DataTableSort, SortDirection,
} from "./components/data-display/DataTable";

export { KpiCard } from "./components/data-display/KpiCard";
export type { KpiCardProps } from "./components/data-display/KpiCard";

export { StatCard } from "./components/data-display/StatCard";
export type { StatCardProps } from "./components/data-display/StatCard";

// ── Layout ──
export { PageHeader } from "./components/layout/PageHeader";
export type { PageHeaderProps } from "./components/layout/PageHeader";

export { Section } from "./components/layout/Section";
export type { SectionProps } from "./components/layout/Section";

export { ServiceTabBar } from "./components/layout/ServiceTabBar";
export type { ServiceTabBarProps, ServiceTabItem } from "./components/layout/ServiceTabBar";

// ── Feedback ──
export { EmptyState } from "./components/feedback/EmptyState";
export type { EmptyStateProps } from "./components/feedback/EmptyState";

export { Loading } from "./components/feedback/Loading";
export type { LoadingProps } from "./components/feedback/Loading";

export { ErrorBoundary } from "./components/feedback/ErrorBoundary";
export type { ErrorBoundaryProps, ErrorBoundaryState } from "./components/feedback/ErrorBoundary";

export { PageLoader } from "./components/feedback/PageLoader";
export type { PageLoaderProps } from "./components/feedback/PageLoader";

// ── Charts (recharts wrappers; recharts is an optional peer dep) ──
export {
  BarChart, LineChart, AreaChart, DonutChart, Sparkline,
} from "./components/charts/charts";
export type {
  CartesianChartProps, DonutChartProps, SparklineProps,
} from "./components/charts/charts";
export { chartColors, chartColorsCool, chartSequential } from "./components/charts/colors";

// ── Service subscription (presentational editor; consumer supplies data) ──
export { ServiceSubscriptionEditor } from "./components/service-subscription/ServiceSubscriptionEditor";
export { ScopeRowsEditor, newScopeRow } from "./components/service-subscription/ScopeRowEditor";
export { PageAccessGrid } from "./components/service-subscription/PageAccessGrid";
export { AiModelPicker } from "./components/service-subscription/AiModelPicker";
export type {
  ModelRef,
  ScopeRow,
  ServiceSubscriptionValue,
  ModelOption,
  ServiceSubscriptionEditorOptions,
  ServiceSubscriptionEditorProps,
} from "./components/service-subscription/types";
export type { ScopeRowsEditorProps } from "./components/service-subscription/ScopeRowEditor";
export type { PageAccessGridProps } from "./components/service-subscription/PageAccessGrid";
export type { AiModelPickerProps } from "./components/service-subscription/AiModelPicker";

// ── Domain ──
export { CategoryBadge } from "./components/domain/CategoryBadge";
export type { CategoryBadgeProps } from "./components/domain/CategoryBadge";

export { TrendIndicator } from "./components/domain/TrendIndicator";
export type { TrendIndicatorProps } from "./components/domain/TrendIndicator";

export { CommodityCard } from "./components/domain/CommodityCard";
export type { CommodityCardProps } from "./components/domain/CommodityCard";

export { InrityLogo } from "./components/domain/InrityLogo";
export type { InrityLogoProps } from "./components/domain/InrityLogo";

export { MetricPanelHeader, PeriodToggle } from "./components/data-display/MetricPanelHeader";
export type {
  MetricPanelHeaderProps,
  PeriodToggleProps,
  Granularity,
} from "./components/data-display/MetricPanelHeader";
