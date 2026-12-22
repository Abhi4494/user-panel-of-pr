import { useEffect, useState, type FormEvent } from "react";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@procure-resource/ui";
import { saveGraph, type SaveGraphInput } from "@/features/price-intelligence/services/graphBuilder";

interface SaveGraphDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Name of the graph being saved (shown under the heading). */
  graphName: string;
  /** What is saved with the title and summary: unit, currency and every series on the chart. */
  graph: Omit<SaveGraphInput, "title" | "description">;
}

const field = "w-full rounded-lg border border-divider bg-white px-3.5 text-sm text-ink placeholder:text-ink-placeholder focus-visible:border-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/20";

/** "Add to Dashboard": a title and a summary; Save stores the graph as it is shown now (the old panel's Save Graph). */
export function SaveGraphDialog({ open, onOpenChange, graphName, graph }: SaveGraphDialogProps) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) {
      setTitle("");
      setSummary("");
      setError("");
      setDone(false);
    }
  }, [open]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError("Enter a title.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await saveGraph({ ...graph, title: title.trim(), description: summary.trim() });
      setDone(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "We could not add this graph to your dashboard right now. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add this graph to your dashboard</DialogTitle>
            <DialogDescription>{graphName}</DialogDescription>
          </DialogHeader>
          {done ? (
            <p role="status" className="text-sm text-ink">The graph was added to your dashboard. You can find it in My Space.</p>
          ) : (
            <>
              <label className="grid gap-1 text-sm font-medium text-ink">
                Title
                <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} placeholder="Title" className={`${field} h-11`} autoFocus />
              </label>
              <label className="grid gap-1 text-sm font-medium text-ink">
                Summary
                <textarea value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={1000} rows={4} placeholder="Summary" className={`${field} resize-y py-3`} />
              </label>
              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            </>
          )}
          <DialogFooter>
            {done ? (
              <Button type="button" onClick={() => onOpenChange(false)}>Close</Button>
            ) : (
              <>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
              </>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
