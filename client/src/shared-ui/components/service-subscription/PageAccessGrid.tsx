import { cn } from "@/shared-ui/lib/utils";
import { Label } from "@/shared-ui/components/ui/label";
import { Switch } from "@/shared-ui/components/ui/switch";

export interface PageAccessGridProps {
  pages: { key: string; name: string }[];
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
}

/** Page-access toggle grid — one Switch per registry page. */
export function PageAccessGrid({ pages, value, onChange, disabled = false }: PageAccessGridProps) {
  const toggle = (pageKey: string, on: boolean) =>
    onChange(on ? [...value, pageKey] : value.filter((x) => x !== pageKey));

  return (
    <div>
      <Label>Page access</Label>
      {pages.length === 0 ? (
        <p className={cn("mt-2 text-xs text-muted-foreground")}>
          {disabled ? "No pages granted." : "No pages available."}
        </p>
      ) : (
        <div className="mt-2 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((pg) => (
            <label key={pg.key} className="flex items-center gap-2 text-sm">
              <Switch
                checked={value.includes(pg.key)}
                disabled={disabled}
                onCheckedChange={(on: boolean) => toggle(pg.key, on)}
              />
              <span>{pg.name}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
