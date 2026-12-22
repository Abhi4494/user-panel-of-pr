import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, LogOut } from "lucide-react";
import { cn, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@procure-resource/ui";
import { ACCOUNT_MENU } from "@/features/price-intelligence/data/user";
import { useCurrentUser } from "@/features/price-intelligence/lib/UserContext";
import { oldUiUrl } from "@/features/price-intelligence/lib/paths";
import { openOldUi } from "@/features/price-intelligence/lib/uiVersion";
import { logout } from "@/features/price-intelligence/services/priceIntelligence";

/**
 * Account menu. Same structure as the old panel's popover: profile summary, the four account rows (icon, label,
 * optional description) and a full-width Logout button. Account screens still live in the old panel, so those rows
 * open it; Logout ends the session and returns to the panel's sign-in screen.
 */
/** Round avatar: the uploaded photo when there is one, otherwise `fallback` (initials) on the brand colour. */
function Avatar({ src, fallback, className }: { src?: string; fallback: string; className: string }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) return <img src={src} alt="" onError={() => setBroken(true)} className={`${className} rounded-full object-cover`} />;
  return <span aria-hidden className={`${className} grid place-items-center rounded-full`}>{fallback}</span>;
}

export function UserMenu() {
  const { user, loading } = useCurrentUser();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      window.location.assign(oldUiUrl("/account/login"));
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-surface-muted" aria-label="Account menu">
          <Avatar src={user?.avatarUrl} fallback={user?.initials ?? ""} className={cn("size-8 bg-brand text-xs font-semibold text-white", loading && "animate-pulse bg-lavender-strong")} />
          <span className="hidden text-left leading-tight xl:block">
            {loading ? (
              <span className="block h-8 w-24 animate-pulse rounded bg-surface-muted" aria-hidden />
            ) : (
              <>
                <span className="block max-w-40 truncate text-sm font-semibold text-ink">{user?.name}</span>
                <span className="block text-[11px] text-ink-muted">{user?.roleLabel}</span>
              </>
            )}
          </span>
          <ChevronDown className="hidden size-4 text-ink-muted xl:block" aria-hidden />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-[272px] rounded-lg p-0">
        <div className="flex items-center gap-4 bg-surface-muted px-5 py-5">
          <Avatar src={user?.avatarUrl} fallback={user?.name.charAt(0).toUpperCase() ?? ""} className="size-14 shrink-0 bg-lavender-strong text-base font-semibold text-brand-deep" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{user?.name ?? "My account"}</p>
            <p className="text-[11px] font-medium uppercase tracking-wide text-ink-placeholder">{user?.roleLabel}</p>
          </div>
        </div>

        {ACCOUNT_MENU.map(({ id, label, to, oldPath, icon: Icon, description }) => (
          <DropdownMenuItem
            key={id}
            onSelect={() => (to ? navigate(to) : openOldUi(oldPath))}
            className="cursor-pointer gap-4 rounded-none border-t border-divider px-5 py-3.5 focus:bg-lavender focus:text-ink [&_svg]:size-5 [&_svg]:text-ink-muted"
          >
            <Icon aria-hidden />
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-ink">{label}</span>
              {description && <span className="block text-xs text-ink-placeholder">{description}</span>}
            </span>
          </DropdownMenuItem>
        ))}

        <div className="border-t border-divider p-4">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-busy={loggingOut}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-header-deep text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 disabled:opacity-60"
          >
            <LogOut className="size-4" aria-hidden />
            Logout
          </button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
