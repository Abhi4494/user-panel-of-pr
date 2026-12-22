import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { TooltipProvider } from "@procure-resource/ui";
import { TopNav } from "./TopNav";
import { SideRail } from "./SideRail";
import { UserProvider } from "@/features/price-intelligence/lib/UserContext";

/** Persistent chrome: top navigation + slim left rail around every page. */
export function AppShell() {
  const [drawer, setDrawer] = useState(false);
  const { pathname } = useLocation();

  // Scroll to top and close the mobile drawer on navigation.
  useEffect(() => {
    setDrawer(false);
    document.getElementById("pi-main")?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <UserProvider>
    <TooltipProvider delayDuration={150}>
      <div className="flex h-full flex-col">
        <TopNav onOpenMenu={() => setDrawer(true)} />
        <div className="flex min-h-0 flex-1">
          <SideRail open={drawer} onClose={() => setDrawer(false)} />
          <main id="pi-main" className="pi-scroll min-w-0 flex-1 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </TooltipProvider>
    </UserProvider>
  );
}
