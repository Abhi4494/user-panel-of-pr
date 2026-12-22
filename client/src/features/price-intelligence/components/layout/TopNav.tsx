import { useState, type FormEvent } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Bell, Menu, Search, TrendingUp /* , Sparkles */ } from "lucide-react";
import { cn } from "@procure-resource/ui";
import { VersionSwitch } from "./VersionSwitch";
import { UserMenu } from "./UserMenu";
import { paths } from "@/features/price-intelligence/lib/paths";
import { openOldUi } from "@/features/price-intelligence/lib/uiVersion";

interface Tab {
  label: string;
  to: string;
  /** Extra path prefixes that keep this tab highlighted (sub screens of the same flow). */
  also?: string[];
}

const TABS: Tab[] = [
  { label: "Dashboard", to: paths.home },
  { label: "Explore Products", to: paths.explore, also: [paths.trends] },
  { label: "Compare", to: paths.compare },
  // Hidden for now (uncomment to bring back):
  // { label: "Live Disruption", to: paths.disruption },
  // { label: "News & Development", to: paths.news },
  { label: "My Space", to: paths.workspace },
];

interface TopNavProps {
  onOpenMenu: () => void;
}

export function TopNav({ onOpenMenu }: TopNavProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const isActive = (tab: Tab) => [tab.to, ...(tab.also ?? [])].some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(`${paths.explore}${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`);
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-divider bg-white px-3 sm:px-4">
      <button type="button" onClick={onOpenMenu} aria-label="Open navigation" className="grid size-9 place-items-center rounded-lg text-ink-muted hover:bg-surface-muted md:hidden">
        <Menu className="size-5" />
      </button>

      <NavLink to={paths.home} aria-label="Price Intelligence home" className="mr-1 grid size-8 shrink-0 place-items-center rounded-lg bg-linear-to-br/srgb from-brand to-header-mid text-white">
        <TrendingUp className="size-4" aria-hidden />
      </NavLink>

      <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={cn(
              "rounded-lg px-3 py-1.5 text-[13px] font-medium leading-normal transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/40",
              isActive(tab) ? "bg-lavender-strong text-brand-deep" : "text-ink-muted hover:bg-surface-muted hover:text-ink",
            )}
          >
            {tab.label}
          </NavLink>
        ))}
        {/* "Inrity AI" button hidden for now; remove the comment markers to bring it back (also restore the Sparkles import).
        <NavLink
          to={paths.inrity}
          className={({ isActive: a }) =>
            cn(
              "ml-1 inline-flex items-center gap-1.5 rounded-lg bg-linear-to-r/srgb from-inrity-from to-inrity-to px-3 py-1.5 text-sm font-semibold text-white shadow-xs transition-opacity hover:opacity-90",
              a && "ring-2 ring-brand/30 ring-offset-1",
            )
          }
        >
          <Sparkles className="size-3.5" aria-hidden />
          Inrity AI
        </NavLink>
        */}
      </nav>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <VersionSwitch label="Switch to Old Version" shortLabel="Old Version" onSwitch={() => openOldUi()} className="hidden sm:inline-flex" />

        <form role="search" onSubmit={submitSearch} className="relative hidden sm:block">
          <label htmlFor="pi-search" className="sr-only">
            Search products
          </label>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
          <input
            id="pi-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            autoComplete="off"
            className="h-9 w-40 rounded-lg border border-divider bg-white pl-8 pr-3 text-sm text-ink placeholder:text-ink-placeholder focus-visible:border-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/20 xl:w-52"
          />
        </form>

        <button type="button" aria-label="Notifications" className="relative grid size-9 place-items-center rounded-lg text-ink-muted hover:bg-surface-muted">
          <Bell className="size-[18px]" />
          <span className="absolute right-2 top-2 size-2 rounded-full bg-red-500 ring-2 ring-white" aria-hidden />
        </button>

        <UserMenu />
      </div>
    </header>
  );
}
