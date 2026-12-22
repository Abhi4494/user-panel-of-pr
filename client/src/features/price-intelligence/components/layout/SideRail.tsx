import { NavLink } from "react-router-dom";
import { X, type LucideIcon } from "lucide-react";
// import { House, LayoutGrid } from "lucide-react";
import { cn } from "@procure-resource/ui";
// import { paths } from "@/features/price-intelligence/lib/paths";

// Typed explicitly because every item below is commented out (an inferred `as const` empty tuple would make the `.map` callback's
// params `never`). To bring the buttons back, uncomment them together with the two imports above.
const ITEMS: readonly { label: string; to: string; icon: LucideIcon }[] = [
  // { label: "Home", to: paths.home, icon: House },
  // { label: "My Space", to: paths.workspace, icon: LayoutGrid },
  // Hidden: "Help & support" opened the Inrity AI chat (md+ screens also have an "Inrity AI" button in the top bar), and the
  // old panel's Help Center (/dashboard/helpcenter) is still a "Coming soon" page. The account menu keeps its own Help Center row.
  // To bring it back, uncomment it and re-add the Headset icon to the lucide-react import; its `to` still points at the
  // Inrity AI chat, so change it first if it should open a help screen.
  // { label: "Help & support", to: paths.inrity, icon: Headset },
];

interface SideRailProps {
  /** Mobile drawer state. On md+ the rail is always visible. */
  open: boolean;
  onClose: () => void;
}

export function SideRail({ open, onClose }: SideRailProps) {
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={onClose} aria-hidden />}
      <aside
        aria-label="Quick navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-56 flex-col gap-1 border-r border-divider bg-white p-3 transition-transform md:static md:z-auto md:w-14 md:translate-x-0 md:items-center md:px-0 md:py-4",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <button type="button" onClick={onClose} aria-label="Close navigation" className="mb-2 ml-auto grid size-8 place-items-center rounded-lg text-ink-muted hover:bg-surface-muted md:hidden">
          <X className="size-4" />
        </button>
        {ITEMS.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={label}
            to={to}
            title={label}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors md:size-9 md:justify-center md:p-0",
                isActive ? "bg-lavender-strong text-brand-deep" : "text-ink-muted hover:bg-surface-muted hover:text-ink",
              )
            }
          >
            <Icon className="size-[18px] shrink-0" aria-hidden />
            <span className="md:sr-only">{label}</span>
          </NavLink>
        ))}
      </aside>
    </>
  );
}
