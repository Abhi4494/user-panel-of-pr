import { Badge, cn } from "@procure-resource/ui";
import type { DisruptionStatus, Severity } from "@/features/price-intelligence/data/content";
import { SEVERITY_STYLE, STATUS_STYLE } from "./styles";

const PILL = "gap-1.5 border-transparent px-2.5 py-1 text-[11px] font-medium leading-none";

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const style = SEVERITY_STYLE[severity];
  return (
    <Badge variant="outline" className={cn(PILL, style.pill, className)}>
      <span aria-hidden className={cn("size-1.5 rounded-full", style.dot)} />
      {severity}
    </Badge>
  );
}

export function StatusBadge({ status, className }: { status: DisruptionStatus; className?: string }) {
  const style = STATUS_STYLE[status];
  return (
    <Badge variant="outline" className={cn(PILL, style.pill, className)}>
      <span aria-hidden className={cn("size-1.5 rounded-full", style.dot)} />
      {status}
    </Badge>
  );
}

/** The red "LIVE" pill next to the page title. */
export function LiveBadge() {
  return (
    <Badge variant="outline" className="gap-1.5 border-transparent bg-red-100 px-2 py-0.5 text-[11px] font-semibold leading-normal text-red-800">
      <span aria-hidden className="size-1.5 rounded-full bg-red-500" />
      LIVE
    </Badge>
  );
}
