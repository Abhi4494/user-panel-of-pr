import { NavLink, Outlet } from "react-router-dom";
import { Lock, PanelsTopLeft, User } from "lucide-react";
import { cn } from "@procure-resource/ui";
import { PageTitle } from "@/features/price-intelligence/components/common/PageTitle";
import { paths } from "@/features/price-intelligence/lib/paths";

const TABS = [
  { label: "Profile", to: paths.profile, icon: User },
  { label: "Change Password", to: paths.changePassword, icon: Lock },
  { label: "Manage Subscription", to: paths.manageSubscription, icon: PanelsTopLeft },
] as const;

/** Frame of the account screens: page title, the three account tabs, then the screen itself. */
export function AccountLayout() {
  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl p-4 sm:p-6">
      <PageTitle title="My Account" subtitle="Your profile, password and subscriptions" />
      <nav aria-label="Account" className="mb-5 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-divider">
        {TABS.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/40",
                isActive ? "border-brand text-brand-deep" : "border-transparent text-ink-muted hover:text-ink",
              )
            }
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
