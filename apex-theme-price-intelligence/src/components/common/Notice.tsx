import { CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "@procure-resource/ui";

/** Inline result of a form action: success (polite) or error (alert). */
export function Notice({ kind, children, className }: { kind: "success" | "error"; children: string; className?: string }) {
  const Icon = kind === "success" ? CircleCheck : CircleAlert;
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-lg px-3 py-2 text-sm",
        kind === "success" ? "bg-success-subtle text-emerald-700" : "bg-red-50 text-red-700",
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}
