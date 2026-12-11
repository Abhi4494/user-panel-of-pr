import type { InsightTab, InsightTabId } from '@/features/product-graph/types';

/** Tab order on the .NET saved-graph page (Views/Dashboard/SavedGraph.cshtml); the product page keeps its own order. */
// The .NET page also has a "Category Strategy Reports" tab (always "Coming Soon"); it is left out here on purpose.
const ORDER: InsightTabId[] = ['supply', 'top-players', 'drivers', 'applications', 'insights', 'production-cost-reports'];

/**
 * The product page's tabs, arranged like the .NET saved-graph page: "Facts" first (the same `Facts` text the product page calls
 * "Supply"), then Top Players, Drivers, Applications, Insights and Production Cost Reports.
 */
export function savedGraphTabs(tabs: InsightTab[]): InsightTab[] {
  const all = tabs.map((tab) => (tab.id === 'supply' ? { ...tab, label: 'Facts' } : tab));
  return ORDER.map((id) => all.find((tab) => tab.id === id)).filter((tab): tab is InsightTab => !!tab);
}
