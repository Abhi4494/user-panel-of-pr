import { useEffect, useRef, useState } from 'react';
import { CircleMinus, CirclePlus, Menu } from 'lucide-react';
import { Heading } from '@/components/ui/Heading';

export type ChartDownloadKind = 'svg' | 'png' | 'csv';

interface ChartHeaderProps {
  title: string;
  /** Parts joined with " | " (name, unit, region). */
  subtitle: string[];
  onZoomIn: () => void;
  onZoomOut: () => void;
  /** Chart menu (☰): Download SVG / PNG / CSV, like the .NET (ApexCharts) toolbar. */
  onDownload?: (kind: ChartDownloadKind) => void;
}

const iconButton =
  'inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-dash-chart-icon transition-colors hover:text-dash-ink focus-visible:outline-2 focus-visible:outline-dash-accent';

/** Chart title + subtitle on the left; zoom in/out and the chart menu on the right. */
export function ChartHeader({ title, subtitle, onZoomIn, onZoomOut, onDownload }: ChartHeaderProps) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <Heading level={2} size="section" className="text-dash-outline">
          {title}
        </Heading>
        <p className="mt-1.5 text-eyebrow text-dash-subtle">{subtitle.join(' | ')}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button type="button" onClick={onZoomIn} aria-label="Zoom in" title="Zoom in" className={iconButton}>
          <CirclePlus size={18} aria-hidden />
        </button>
        <button type="button" onClick={onZoomOut} aria-label="Zoom out" title="Zoom out" className={iconButton}>
          <CircleMinus size={18} aria-hidden />
        </button>
        <div ref={box} className="relative">
          <button
            type="button"
            aria-label="Chart menu"
            title="Chart menu"
            aria-haspopup="menu"
            aria-expanded={open}
            disabled={!onDownload}
            onClick={() => setOpen((v) => !v)}
            className={`${iconButton} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <Menu size={18} aria-hidden />
          </button>
          {open && onDownload && (
            <div role="menu" className="absolute top-full right-0 z-30 mt-1 w-40 rounded-md border border-dash-hairline bg-dash-surface py-1 shadow-dash-card">
              {(['svg', 'png', 'csv'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  role="menuitem"
                  className="block w-full px-4 py-2 text-right text-sm text-dash-ink hover:bg-dash-hover focus-visible:outline-2 focus-visible:outline-dash-accent"
                  onClick={() => {
                    setOpen(false);
                    onDownload(kind);
                  }}
                >
                  Download {kind.toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
