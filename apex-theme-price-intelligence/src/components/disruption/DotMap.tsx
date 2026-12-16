import type { Disruption } from "@/data/content";

/**
 * Stylised dot-matrix world map. Each row lists [startCol, endCol] land spans on a 64 x 26 grid
 * (5.625° per column, rows run from 80°N down to 60°S). Good enough to place disruption pins without a map library.
 */
const LAND: Record<number, [number, number][]> = {
  0: [[19, 27]],
  1: [[4, 12], [19, 28], [38, 56]],
  2: [[3, 16], [19, 27], [32, 37], [38, 60]],
  3: [[2, 17], [20, 25], [31, 38], [38, 62]],
  4: [[3, 19], [31, 40], [40, 62]],
  5: [[4, 20], [30, 40], [40, 61]],
  6: [[5, 21], [29, 40], [40, 58]],
  7: [[6, 22], [29, 39], [40, 57]],
  8: [[7, 21], [29, 38], [39, 57]],
  9: [[8, 20], [29, 37], [38, 57]],
  10: [[9, 19], [29, 36], [37, 53], [54, 56]],
  11: [[10, 15], [16, 19], [29, 36], [38, 48], [50, 55]],
  12: [[13, 16], [17, 21], [29, 36], [38, 42], [43, 47], [51, 56]],
  13: [[14, 17], [18, 24], [30, 37], [39, 41], [44, 46], [52, 57]],
  14: [[18, 25], [30, 37], [40, 42], [52, 59]],
  15: [[18, 26], [31, 38], [40, 42], [52, 60]],
  16: [[18, 27], [32, 38], [40, 42], [53, 60]],
  17: [[19, 27], [32, 38], [40, 41], [53, 61]],
  18: [[20, 27], [32, 39], [54, 62]],
  19: [[20, 26], [32, 39], [53, 61]],
  20: [[20, 25], [33, 38], [53, 61]],
  21: [[21, 25], [34, 37], [55, 60]],
  22: [[21, 24], [57, 59]],
  23: [[21, 23]],
  24: [[21, 23]],
  25: [[21, 22]],
};

const COLS = 64;
const ROWS = 26;
const CELL = 16;
const W = COLS * CELL;
const H = ROWS * CELL;

const project = ([lon, lat]: [number, number]) => ({
  x: ((lon + 180) / 360) * W,
  y: ((80 - lat) / 140) * H,
});

const pinColor: Record<Disruption["severity"], string> = { Critical: "#EF4444", High: "#F97316", Medium: "#F59E0B", Low: "#9CA3AF" };

interface DotMapProps {
  items: Disruption[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function DotMap({ items, selectedId, onSelect }: DotMapProps) {
  const dots: { x: number; y: number }[] = [];
  Object.entries(LAND).forEach(([row, spans]) => {
    spans.forEach(([a, b]) => {
      for (let c = a; c <= b; c += 1) dots.push({ x: c * CELL + CELL / 2, y: Number(row) * CELL + CELL / 2 });
    });
  });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="World map of active disruptions">
      <g fill="#DDD6F0">
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={3.4} />
        ))}
      </g>
      {items.map((d) => {
        const { x, y } = project(d.coords);
        const selected = d.id === selectedId;
        return (
          <g key={d.id} transform={`translate(${x},${y})`} className="cursor-pointer" onClick={() => onSelect(selected ? null : d.id)}>
            {d.status === "Active" && <circle r={14} fill={pinColor[d.severity]} opacity={0.18} />}
            <circle r={selected ? 8 : 6} fill={pinColor[d.severity]} stroke="#fff" strokeWidth={2} />
            <title>{`${d.facility} — ${d.severity}`}</title>
          </g>
        );
      })}
    </svg>
  );
}
