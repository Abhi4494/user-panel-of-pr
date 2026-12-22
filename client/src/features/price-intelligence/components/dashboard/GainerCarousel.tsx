import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { paths } from "@/features/price-intelligence/lib/paths";
import { formatPct, formatPrice } from "@/features/price-intelligence/lib/format";
import type { TopGainer } from "@/features/price-intelligence/services/dashboard";
import arrowLeft from "@/features/price-intelligence/assets/dashboard/arrow-circle-left.svg";
import arrowRight from "@/features/price-intelligence/assets/dashboard/arrow-circle-right.svg";
import gainerDot from "@/features/price-intelligence/assets/dashboard/gainer-dot.svg";

/*
 * Hero visual of the dashboard (Figma "My Dashboard"): a price card for the top gainer with a second card peeking out
 * from behind it, plus the arrows and dots that move between gainers.
 *
 * In Figma the card is a 720px-wide price card shown at 44.08% (front) and 36.82% (behind) inside the 437px hero.
 * Everything inside is written in the card's own pixels and the whole card is scaled to its slot, so the proportions
 * (and the tiny text) stay as designed at any hero width.
 */
const CARD_W = 720;
const CARD_H = 421.4;
const HERO_W = 437;
const FRONT = { left: 28 / HERO_W, width: 317.346 / HERO_W };
const BACK = { left: 154 / HERO_W, top: 56 / HERO_W, width: 265.137 / HERO_W };
/** How far the front card bleeds past the hero's bottom edge (the hero clips it). */
const BLEED = 10 / HERO_W;
const PLOT = { left: 42, width: 614, top: 28, height: 159 };

const axisDate = (label: string) => label.replace(/ (\d\d)$/, " '$1");
const axisPrice = (v: number) => (v >= 100 ? Math.round(v).toLocaleString("en-US") : v.toFixed(2));

function PriceCard({ gainer, scale, className, style }: { gainer: TopGainer; scale: number; className?: string; style?: React.CSSProperties }) {
  const values = gainer.series.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const last = Math.max(values.length - 1, 1);
  const line = values.map((v, i) => `${i === 0 ? "M" : "L"}${(PLOT.left + (i / last) * PLOT.width).toFixed(2)},${(PLOT.top + (1 - (v - min) / span) * PLOT.height).toFixed(2)}`).join(" ");
  const ticks = [0, 1, 2, 3].map((k) => max - (k * span) / 3);
  const dates = [0, 1, 2, 3].map((k) => gainer.series[Math.round((k * last) / 3)]?.label ?? "");

  return (
    <div
      aria-hidden
      className={`absolute left-0 top-0 flex origin-top-left flex-col gap-4 overflow-hidden rounded-[15.04px] leading-[normal] border-[1.88px] border-strong bg-white p-8 shadow-elev-1 ${className ?? ""}`}
      style={{ width: CARD_W, height: CARD_H, transform: `scale(${scale})`, ...style }}
    >
      <div className="flex flex-col gap-1">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#f1ecfe] py-[3px] pl-2 pr-2.5">
          <img src={gainerDot} alt="" className="size-1.5" />
          <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-wide text-brand-deep">Top gainer · last 30 days</span>
        </span>
        <span className="truncate text-[22px] font-bold text-[#0f172a]">{gainer.name} · {gainer.region}</span>
      </div>
      <div className="flex items-baseline gap-[14px]">
        <span className="whitespace-nowrap text-[40px] font-bold text-[#0f172a]">{formatPrice(gainer.price, { decimals: gainer.price >= 100 ? 0 : 2 })}</span>
        <span className="whitespace-nowrap text-base text-ink-muted">/ {gainer.unit === "MT" ? "tonne" : gainer.unit}</span>
        <span className="whitespace-nowrap rounded-full bg-[#d1fae5] px-2.5 py-1 text-[13px] font-semibold text-[#047857]">▲ {formatPct(gainer.momPct)}</span>
      </div>
      <div className="relative h-[200px] w-[656px] shrink-0">
        <svg width="656" height="200" viewBox="0 0 656 200" className="absolute left-0 top-0" fill="none">
          <path d={line} stroke="#7847DC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {ticks.map((t, k) => (
          <span key={k} className="absolute w-9 -translate-x-full text-right text-[11px] text-ink-placeholder" style={{ left: 36, top: [21, 74, 127, 180][k] }}>{axisPrice(t)}</span>
        ))}
      </div>
      <div className="relative h-[13px] w-[656px] shrink-0 text-[11px] text-ink-placeholder">
        {dates.map((d, k) => (
          <span key={k} className="absolute top-0 whitespace-nowrap" style={{ left: PLOT.left + k * 192 }}>{axisDate(d)}</span>
        ))}
      </div>
    </div>
  );
}

interface GainerCarouselProps {
  gainers: TopGainer[] | undefined;
  loading: boolean;
}

/** Renders the arrows + dots row, then the card stage pinned to the bottom of the hero (a flex column). */
export function GainerCarousel({ gainers, loading }: GainerCarouselProps) {
  const [index, setIndex] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    setWidth(el.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const count = gainers?.length ?? 0;
  const current = count ? index % count : 0;
  const front = gainers?.[current];
  const back = count > 1 ? gainers?.[(current + 1) % count] : undefined;
  const step = (by: number) => setIndex((i) => (i + by + count) % count);

  const frontScale = (FRONT.width * width) / CARD_W;
  const backScale = (BACK.width * width) / CARD_W;
  const frontHeight = CARD_H * frontScale;

  return (
    <Fragment>
      <div className="mt-auto flex h-5 w-[79.86%] items-center justify-end gap-3" role="group" aria-roledescription="carousel" aria-label="Top gainers">
        {count > 1 && (
          <Fragment>
            <button type="button" onClick={() => step(-1)} aria-label="Previous top gainer" className="size-6 shrink-0 rounded-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand">
              <img src={arrowLeft} alt="" className="size-6" />
            </button>
            <div className="flex h-1.5 items-center gap-[3px]" aria-hidden>
              {gainers?.map((g, i) => <span key={`${g.slug}-${g.region}`} className={i === current ? "size-1.5 rounded-full bg-brand-deep" : "size-[3px] rounded-full bg-ink-placeholder"} />)}
            </div>
            <button type="button" onClick={() => step(1)} aria-label="Next top gainer" className="size-6 shrink-0 rounded-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand">
              <img src={arrowRight} alt="" className="size-6" />
            </button>
            <span className="sr-only" aria-live="polite">Top gainer {current + 1} of {count}</span>
          </Fragment>
        )}
      </div>

      <div className="pt-[15px]" style={{ marginBottom: `-${BLEED * width}px` }}>
        <div ref={stage} className="relative w-full" style={{ height: front ? frontHeight : loading ? CARD_H * ((FRONT.width * width) / CARD_W) : 0 }} aria-busy={loading}>
          {!front && loading && width > 0 && (
            <div className="absolute animate-pulse rounded-lg border border-strong bg-white/70" style={{ left: FRONT.left * width, width: FRONT.width * width, height: frontHeight }} />
          )}
          {back && width > 0 && (
            <PriceCard gainer={back} scale={backScale} className="pointer-events-none" style={{ left: BACK.left * width, top: BACK.top * width }} />
          )}
          {front && width > 0 && (
            <Link
              to={paths.product(front.slug)}
              aria-label={`Top gainer, last 24 hours: ${front.name}, ${front.region}. ${formatPrice(front.price, { decimals: front.price >= 100 ? 0 : 2 })} per ${front.unit}, ${formatPct(front.momPct)}. View price trend`}
              className="absolute rounded-[6.6px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand"
              style={{ left: FRONT.left * width, top: 0, width: FRONT.width * width, height: frontHeight }}
            >
              <PriceCard gainer={front} scale={frontScale} />
            </Link>
          )}
        </div>
      </div>
    </Fragment>
  );
}
