import { Fragment, type ReactNode } from "react";
import { cn } from "../../lib/utils";

export interface ServiceTabItem {
  label: string;
  to: string;
  active?: boolean;
}

export interface ServiceTabBarProps {
  items: ServiceTabItem[];
  className?: string;
  // Router-agnostic: supply the app's router link (e.g. react-router <Link>).
  // Receives the item, the computed className, and the label; must render an
  // anchor-like element that navigates to item.to. Falls back to a plain <a>.
  renderItem?: (item: ServiceTabItem, className: string, label: ReactNode) => ReactNode;
}

const TAB_BASE = "border-b-2 px-3 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap";
const TAB_ACTIVE = "border-primary text-primary";
const TAB_INACTIVE = "border-transparent text-gray-500 hover:text-gray-700";

export function ServiceTabBar({ items, className, renderItem }: ServiceTabBarProps) {
  return (
    <nav className={cn("flex items-center gap-1 border-b border-gray-200", className)}>
      {items.map((item) => {
        const itemClass = cn(TAB_BASE, item.active ? TAB_ACTIVE : TAB_INACTIVE);
        return (
          <Fragment key={item.to}>
            {renderItem ? (
              renderItem(item, itemClass, item.label)
            ) : (
              <a href={item.to} className={itemClass} aria-current={item.active ? "page" : undefined}>
                {item.label}
              </a>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
