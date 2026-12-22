import type { ReactNode } from "react";
import { Info, RefreshCw } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, cn } from "@procure-resource/ui";
import type { Methodology, ScorePoint } from "@/features/price-intelligence/data/content";
import { TONE_STYLE } from "./styles";

const BORDER = "border-[#f0f1f5]";
const SECTION_LABEL = "text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted";

function Section({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between">
        <h3 className={SECTION_LABEL}>{title}</h3>
        {aside && <span className="text-[11px] font-medium text-ink-placeholder">{aside}</span>}
      </div>
      <div className={cn("overflow-hidden rounded-[14px] border bg-white", BORDER)}>{children}</div>
    </section>
  );
}

function ScoreChip({ point }: { point: ScorePoint }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md border bg-[#fafafc] py-[3px] pl-1.5 pr-2 text-[10.5px] font-semibold text-ink-muted", BORDER)}>
      <span aria-hidden className={cn("size-1.5 rounded-full", TONE_STYLE[point.tone].dot)} />
      +{point.points}
    </span>
  );
}

interface MethodologyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  methodology: Methodology;
}

/** "Impact Assessment Methodology": scoring factors, impact thresholds and a worked example, all read from `methodology`. */
export function MethodologyDialog({ open, onOpenChange, methodology: m }: MethodologyDialogProps) {
  const totalWeight = m.factors.reduce((sum, f) => sum + f.weight, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex max-h-[min(88vh,760px)] w-[calc(100%-2rem)] max-w-[640px] flex-col gap-0 overflow-hidden rounded-[20px] bg-white p-0 shadow-[0_16px_48px_-8px_#11182714]",
          BORDER,
          // The library's own close button, moved onto the header's centre line.
          "[&>button:last-child]:right-5 [&>button:last-child]:top-[22px] [&>button:last-child]:grid [&>button:last-child]:size-8 [&>button:last-child]:place-items-center [&>button:last-child]:rounded-full [&>button:last-child]:opacity-100 hover:[&>button:last-child]:bg-slate-100",
        )}
      >
        <header className={cn("flex shrink-0 items-center gap-3 border-b py-[22px] pl-7 pr-16", BORDER)}>
          <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#f5f0ff] text-brand">
            <Info className="size-[18px]" aria-hidden />
          </span>
          <div className="min-w-0">
            <DialogTitle className="text-base font-semibold leading-tight tracking-normal text-[#0f1218]">{m.title}</DialogTitle>
            <DialogDescription className="mt-px text-xs leading-tight">{m.subtitle}</DialogDescription>
          </div>
        </header>

        <div className="flex flex-col gap-8 overflow-y-auto px-7 py-6">
          <p className="text-[13.5px] leading-[1.6] text-ink-muted">{m.intro}</p>

          <Section title="Scoring factors" aside={`Total weight · ${totalWeight}%`}>
            <ul>
              {m.factors.map((f) => (
                <li key={f.id} className={cn("flex items-center gap-4 border-b px-[18px] py-4 last:border-b-0", BORDER)}>
                  <span className="w-14 shrink-0 text-[22px] font-bold leading-none text-[#0f1218]">{f.weight}%</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-[#0f1218]">{f.title}</p>
                    <p className="mt-[3px] text-xs leading-normal text-ink-muted">{f.text}</p>
                  </div>
                  <div className="hidden shrink-0 gap-1 sm:flex" aria-label="Points scale">
                    {f.scale.map((p) => (
                      <ScoreChip key={p.points} point={p} />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Impact thresholds">
            <ul>
              {m.thresholds.map((t) => (
                <li key={t.id} className={cn("flex items-center gap-4 border-b px-[18px] py-4 last:border-b-0", BORDER)}>
                  <div className="flex w-[180px] shrink-0 items-center gap-2.5">
                    <span aria-hidden className={cn("size-2.5 rounded-full", TONE_STYLE[t.tone].dot)} />
                    <span className="flex items-baseline gap-2">
                      <span className="text-[13px] font-semibold text-[#0f1218]">{t.level}</span>
                      <span className="text-xs text-ink-placeholder">{t.range}</span>
                    </span>
                  </div>
                  <p className="min-w-0 flex-1 text-xs leading-normal text-ink-muted">{t.text}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Example calculation">
            <div className={cn("border-b bg-[#fafafc] px-[18px] py-4", BORDER)}>
              <p className="text-[13.5px] font-semibold text-[#0f1218]">{m.example.title}</p>
              <p className="mt-0.5 text-xs text-ink-muted">{m.example.subtitle}</p>
            </div>
            <ul>
              {m.example.rows.map((row) => (
                <li key={row.label} className={cn("flex items-center gap-3 border-b px-[18px] py-3 text-[12.5px]", BORDER)}>
                  <span className="w-[170px] shrink-0 font-medium text-ink-muted">{row.label}</span>
                  <span className="min-w-0 flex-1 text-[#0f1218]">{row.detail}</span>
                  <span className="font-semibold text-[#0f1218]">+{row.points}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between bg-[#fafafc] px-[18px] py-3.5">
              <p className="flex items-baseline gap-2.5">
                <span className="text-[12.5px] font-medium text-ink-muted">{m.example.total.label}</span>
                <span className="text-base font-bold text-[#0f1218]">{m.example.total.score} / {m.maxScore}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <span aria-hidden className={cn("size-2 rounded-full", TONE_STYLE[m.example.total.outcome.tone].dot)} />
                <span className={cn("text-[12.5px] font-semibold", TONE_STYLE[m.example.total.outcome.tone].text)}>{m.example.total.outcome.label}</span>
              </p>
            </div>
          </Section>

          <p className="flex items-center gap-2 pt-1 text-[11.5px] leading-normal text-ink-placeholder">
            <RefreshCw className="size-[13px] shrink-0" aria-hidden />
            {m.footnote}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
