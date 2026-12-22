import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@procure-resource/ui";
import { SEVERITIES, type Disruption, type Severity } from "@/features/price-intelligence/data/content";
import { clusterByRegion, type RegionCluster } from "@/features/price-intelligence/data/disruptions";
import { MAP_BOUNDS, MAP_HEIGHT, WORLD_LAND_PATH, projectLonLat, type MapPoint } from "@/features/price-intelligence/data/worldMap";
import { clamp } from "@/features/price-intelligence/lib/format";
import { DisruptionCard } from "./DisruptionCard";
import { SEVERITY_STYLE } from "./styles";

const W = MAP_BOUNDS.width;
const H = MAP_HEIGHT;
const MIN_ZOOM = 1;
const MAX_ZOOM = 8;
/** Region bubbles ("Europe (4)") show while the map is zoomed out; zooming in swaps them for the individual pins. */
const CLUSTER_MAX_ZOOM = 1.9;
const CARD_WIDTH = 320;
const CARD_FALLBACK_HEIGHT = 347;

/** The visible part of the map: a zoom factor and the point in the middle, in map units. */
interface View {
  zoom: number;
  cx: number;
  cy: number;
}
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const boxOf = ({ zoom, cx, cy }: View): Box => ({ x: cx - W / zoom / 2, y: cy - H / zoom / 2, w: W / zoom, h: H / zoom });

function clampView(v: View): View {
  const zoom = clamp(v.zoom, MIN_ZOOM, MAX_ZOOM);
  return { zoom, cx: clamp(v.cx, W / zoom / 2, W - W / zoom / 2), cy: clamp(v.cy, H / zoom / 2, H - H / zoom / 2) };
}

/** Zoom so a region's pins fill the map, with some room around them. */
function fitView({ center, bounds }: RegionCluster): View {
  const w = bounds.maxX - bounds.minX + 160;
  const h = bounds.maxY - bounds.minY + 120;
  return clampView({ zoom: clamp(Math.min(W / w, H / h), 2, 6), cx: center.x, cy: center.y });
}

const toPercent = (p: MapPoint, b: Box): MapPoint => ({ x: ((p.x - b.x) / b.w) * 100, y: ((p.y - b.y) / b.h) * 100 });

/** Where the details card goes next to a pin (pixels inside the map), flipping to the left near the right edge. */
function placeCard(pin: MapPoint, size: { w: number; h: number }, cardHeight: number) {
  const gap = 16;
  const margin = 10;
  const onRight = pin.x + gap + CARD_WIDTH + margin <= size.w;
  const top = clamp(pin.y - 56, margin, Math.max(margin, size.h - cardHeight - margin));
  return {
    left: onRight ? pin.x + gap : Math.max(margin, pin.x - gap - CARD_WIDTH),
    top,
    tip: clamp(pin.y - top, 20, Math.max(20, cardHeight - 20)),
    side: onRight ? ("left" as const) : ("right" as const),
  };
}

interface DisruptionMapProps {
  items: Disruption[];
  /** The event whose card stays open; hovering a pin previews another one. */
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Severity levels for the legend. */
  severities: readonly Severity[];
  /** Maximum impact score, for the card's "6.0 /12". */
  maxScore: number;
  /** Page with more on an event, for the link in its card. */
  detailPath?: (item: Disruption) => string | undefined;
  onClearFilters?: () => void;
}

/**
 * World map of disruptions. Pins sit wherever the event's [longitude, latitude] says; nothing is placed by hand, so any
 * list the API returns renders. Drag to pan once zoomed, use the buttons or a region bubble to zoom.
 */
export function DisruptionMap({ items, selectedId, onSelect, severities, maxScore, detailPath, onClearFilters }: DisruptionMapProps) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null);
  const [view, setView] = useState<View>({ zoom: 1, cx: W / 2, cy: H / 2 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [cardHeight, setCardHeight] = useState(CARD_FALLBACK_HEIGHT);
  const [hoverId, setHoverId] = useState<string | null>(null);

  const box = boxOf(view);
  const clusters = useMemo(() => clusterByRegion(items), [items]);
  // Most severe first: that is the tab order, and the same order puts those pins on top (see zIndex below).
  const pins = useMemo(() => [...items].sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity)), [items]);

  const activeId = hoverId ?? selectedId;
  const active = items.find((d) => d.id === activeId) ?? null;
  const activePin = active ? toPercent(projectLonLat(active.coords), box) : null;
  const placement =
    active && activePin && size.w > 0 && activePin.x >= 0 && activePin.x <= 100 && activePin.y >= 0 && activePin.y <= 100
      ? placeCard({ x: (activePin.x / 100) * size.w, y: (activePin.y / 100) * size.h }, size, cardHeight)
      : null;

  useLayoutEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (active && cardRef.current) setCardHeight(cardRef.current.offsetHeight);
  }, [active]);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  // Hovering a pin previews its card; leaving waits a moment so the pointer can cross over to the card.
  const showHover = (id: string) => {
    window.clearTimeout(hoverTimer.current);
    setHoverId(id);
  };
  const hideHover = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHoverId(null), 150);
  };
  const close = useCallback(() => {
    window.clearTimeout(hoverTimer.current);
    setHoverId(null);
    onSelect(null);
  }, [onSelect]);

  // Escape closes the open card wherever focus is (unless a dialog is open on top of the page).
  const cardOpen = active !== null;
  useEffect(() => {
    if (!cardOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector('[role="dialog"]')) close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [cardOpen, close]);

  const zoomBy = (factor: number) => setView((v) => clampView({ ...v, zoom: v.zoom * factor }));

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (view.zoom <= MIN_ZOOM || e.button !== 0 || (e.target as HTMLElement).closest("button, article")) return;
    drag.current = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || size.w === 0) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
    setView(clampView({ zoom: view.zoom, cx: d.cx - (dx / size.w) * box.w, cy: d.cy - (dy / size.h) * box.h }));
  };
  const endDrag = () => {
    if (drag.current?.moved) window.setTimeout(() => (drag.current = null), 0);
    else drag.current = null;
  };
  // A click on the bare map closes the card, unless it ended a drag.
  const onSurfaceClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, article") || drag.current?.moved) return;
    close();
  };

  return (
    <section aria-label="Disruption map" className="overflow-x-auto rounded-xl">
      <div
        ref={surfaceRef}
        style={{ aspectRatio: `${W} / ${H}` }}
        className={cn("relative min-w-[760px] select-none overflow-hidden rounded-xl bg-[#e2e8ee]", view.zoom > MIN_ZOOM && "cursor-grab touch-none active:cursor-grabbing")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClick={onSurfaceClick}
      >
        <svg aria-hidden viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} preserveAspectRatio="none" className="absolute inset-0 size-full">
          <path d={WORLD_LAND_PATH} fill="#f1f4f7" stroke="#d9dee4" strokeWidth={1} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>

        {pins.map((d) => {
          const p = toPercent(projectLonLat(d.coords), box);
          if (p.x < -2 || p.x > 102 || p.y < -2 || p.y > 102) return null;
          const colour = SEVERITY_STYLE[d.severity].pin;
          const isActive = d.id === activeId;
          const dot = isActive ? 16 : 12;
          return (
            <button
              key={d.id}
              type="button"
              aria-label={`${d.facility}, ${d.severity} impact, ${d.type.toLowerCase()}, ${d.status.toLowerCase()}`}
              aria-pressed={d.id === selectedId}
              onClick={() => onSelect(d.id === selectedId ? null : d.id)}
              onMouseEnter={() => showHover(d.id)}
              onMouseLeave={hideHover}
              className="absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand"
              style={{ left: `${p.x}%`, top: `${p.y}%`, zIndex: isActive ? 25 : 10 + SEVERITIES.length - SEVERITIES.indexOf(d.severity) }}
            >
              <span
                className="block rounded-full border-2 border-white transition-[width,height]"
                style={{ width: dot, height: dot, background: colour, boxShadow: `${d.status === "Active" ? `0 0 0 5px ${colour}33, ` : ""}0 1px 3px #0000004d` }}
              />
            </button>
          );
        })}

        {view.zoom < CLUSTER_MAX_ZOOM &&
          clusters.map((c) => {
            const p = toPercent({ x: c.center.x, y: c.bounds.minY }, box);
            return (
              <button
                key={c.region}
                type="button"
                aria-label={`Zoom to ${c.region}, ${c.count} ${c.count === 1 ? "disruption" : "disruptions"}`}
                onClick={() => setView(fitView(c))}
                className="absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full border-2 border-white/70 bg-[#6d5bff] px-3 py-1.5 text-xs font-medium tracking-[0.02em] text-white shadow-[0_4px_10px_-2px_#5b3fe459] transition-colors hover:bg-[#5b3fe4] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                style={{ left: `${p.x}%`, top: `calc(${p.y}% - 14px)` }}
              >
                {c.region} ({c.count})
              </button>
            );
          })}

        {active && placement && (
          <div ref={cardRef} className="absolute z-30" style={{ left: placement.left, top: placement.top }} onMouseEnter={() => showHover(active.id)} onMouseLeave={hideHover}>
            <DisruptionCard item={active} maxScore={maxScore} detailPath={detailPath?.(active)} onClose={close} />
            <span
              aria-hidden
              className={cn("absolute size-2.5 rotate-45 bg-white", placement.side === "left" ? "left-[-6px] border-b border-l border-divider" : "right-[-6px] border-r border-t border-divider")}
              style={{ top: placement.tip - 5 }}
            />
          </div>
        )}

        <div className="absolute right-3 top-3 z-40 flex items-center gap-1.5 rounded border border-strong bg-white p-1 shadow-[0_1px_3px_#0000000f]">
          <button type="button" aria-label="Zoom out" disabled={view.zoom <= MIN_ZOOM} onClick={() => zoomBy(1 / 1.6)} className="grid size-5 place-items-center rounded text-ink transition-colors hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand">
            <Minus className="size-3.5" aria-hidden />
          </button>
          <span aria-hidden className="h-3.5 w-px bg-strong" />
          <button type="button" aria-label="Zoom in" disabled={view.zoom >= MAX_ZOOM} onClick={() => zoomBy(1.6)} className="grid size-5 place-items-center rounded text-ink transition-colors hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand">
            <Plus className="size-3.5" aria-hidden />
          </button>
        </div>

        <ul aria-label="Severity legend" className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-white/90 px-2.5 py-1.5 text-[11px] text-slate-600">
          {severities.map((s) => (
            <li key={s} className="flex items-center gap-1.5">
              <span aria-hidden className="size-2 rounded-full" style={{ background: SEVERITY_STYLE[s].pin }} />
              {s}
            </li>
          ))}
        </ul>
        <p className="absolute bottom-3 right-3 z-20 rounded bg-white/90 px-1.5 py-0.5 text-[10px] text-slate-500">Map: Natural Earth</p>

        {items.length === 0 && (
          <div className="absolute inset-0 z-20 grid place-items-center">
            <div className="rounded-xl border border-divider bg-white px-6 py-5 text-center shadow-[0_4px_12px_#0000001a]">
              <p className="text-sm font-semibold text-ink">No disruptions match these filters</p>
              {onClearFilters && (
                <button type="button" onClick={onClearFilters} className="mt-1 text-sm font-medium text-brand hover:underline">
                  Clear filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
