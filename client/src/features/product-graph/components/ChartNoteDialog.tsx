import { X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Heading } from '@/components/ui/Heading';
import { formatPrice } from '@/features/product-graph/lib/format';
import type { ProductGraph } from '@/features/product-graph/types';

const button = 'h-11 rounded-full px-9 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-accent';

/**
 * "Add Note" dialog (the note icon of the chart toolbar), like the .NET `add_note_modal`: a free-text note that is drawn on the chart as a
 * labelled line at the top of the main series. "Set" applies it (an empty note removes it); Save / Update store it with the graph.
 */
export function ChartNoteDialog({ graph, note, onSet, onClose, hint }: { graph: ProductGraph; note: string; onSet: (text: string) => void; onClose: () => void; hint?: string }) {
  const box = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(note);
  const unitShort = graph.latest.unit.split('/').pop() ?? graph.latest.unit;

  useEffect(() => {
    box.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  function submit(event: FormEvent) {
    event.preventDefault();
    onSet(text.trim());
  }

  // Portalled to <body>: inside the page's container-query wrapper a `fixed` box would be placed and clipped by that wrapper.
  return createPortal(
    <div className="fixed inset-0 z-60 flex items-start justify-center overflow-y-auto bg-ink/60 p-4 sm:items-center" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="chart-note-title" onSubmit={submit} noValidate className="w-full max-w-162.5 rounded-lg bg-dash-surface shadow-dash-card">
        <header className="flex items-center justify-between border-b border-dash-hairline px-6 py-5">
          <Heading id="chart-note-title" level={2} size="section" className="text-dash-ink">
            Add Note
          </Heading>
          <button type="button" onClick={onClose} aria-label="Close" className="inline-flex size-8 items-center justify-center rounded text-dash-subtle hover:text-dash-ink focus-visible:outline-2 focus-visible:outline-dash-accent">
            <X size={20} aria-hidden />
          </button>
        </header>

        <div className="px-6 py-6">
          <p className="text-base text-dash-ink">{graph.name}</p>
          <p className="mt-0.5 text-sm text-dash-subtle">
            Current Price : {formatPrice(graph.latest.price)} {unitShort}
          </p>
          {hint && <p className="mt-1 text-sm text-dash-subtle">{hint}</p>}
          <label className="mt-4 block">
            <span className="sr-only">Custom note</span>
            <textarea
              ref={box}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Custom Note"
              rows={4}
              maxLength={200}
              className="w-full resize-y rounded-lg border border-dash-control-border bg-dash-surface px-3.5 py-3 text-sm text-dash-ink placeholder:text-dash-placeholder focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-dash-accent"
            />
          </label>
        </div>

        <footer className="flex justify-end gap-3 border-t border-dash-hairline px-6 py-5">
          <button type="button" onClick={onClose} className={`${button} border border-dash-control-border font-medium text-dash-ink hover:bg-dash-hover`}>
            Cancel
          </button>
          <button type="submit" className={`${button} bg-dash-outline px-10 font-semibold text-dash-surface transition-opacity hover:opacity-90`}>
            Set
          </button>
        </footer>
      </form>
    </div>,
    document.body,
  );
}
