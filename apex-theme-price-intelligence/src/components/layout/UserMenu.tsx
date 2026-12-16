import { useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@procure-resource/ui";
import { ACCOUNT_MENU, CURRENT_USER } from "@/data/user";
import { oldUiUrl } from "@/lib/paths";
import { openOldUi } from "@/lib/uiVersion";
import { logout } from "@/services/priceIntelligence";

/**
 * Account menu. Same structure as the old panel's popover: profile summary, the four account rows (icon, label,
 * optional description) and a full-width Logout button. Account screens still live in the old panel, so those rows
 * open it; Logout ends the session and returns to the panel's sign-in screen.
 */
export function UserMenu() {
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
        <button type="button" className="flex items-center gap-2 rounded-lg px-1.5 py-1 font-host hover:bg-surface-muted" aria-label="Account menu">
          <span className="grid size-8 place-items-center rounded-full bg-brand text-xs font-medium text-white">{CURRENT_USER.initials}</span>
          <span className="hidden text-left leading-tight xl:block">
            <span className="block text-sm font-medium text-ink">{CURRENT_USER.name}</span>
            <span className="block text-[11px] text-ink-muted">{CURRENT_USER.roleLabel}</span>
          </span>
          <ChevronDown className="hidden size-4 text-ink-muted xl:block" aria-hidden />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-[272px] rounded-lg p-0">
        <div className="flex items-center gap-4 bg-surface-muted px-5 py-5">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-lavender-strong text-base font-semibold text-brand-deep" aria-hidden>
            {CURRENT_USER.name.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{CURRENT_USER.name}</p>
            <p className="text-[11px] font-medium uppercase tracking-wide text-ink-placeholder">{CURRENT_USER.roleLabel}</p>
          </div>
        </div>

        {ACCOUNT_MENU.map(({ id, label, oldPath, icon: Icon, description }) => (
          <DropdownMenuItem
            key={id}
            onSelect={() => openOldUi(oldPath)}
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
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-header-deep text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 disabled:opacity-60"
          >
            <LogOut className="size-4" aria-hidden />
            Logout
          </button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
