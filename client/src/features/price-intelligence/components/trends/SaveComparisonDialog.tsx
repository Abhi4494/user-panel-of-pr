import { useEffect, useState, type FormEvent } from "react";
import { Bookmark } from "lucide-react";
import { Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@procure-resource/ui";
import { saveGraph, type SaveGraphInput } from "@/features/price-intelligence/services/graphBuilder";

interface SaveComparisonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Name the field starts with (the compared products). */
  defaultName: string;
  /** Unit, currency and every series of the comparison. */
  graph: Omit<SaveGraphInput, "title" | "description">;
}

/** "Save comparison": one View name field, like the staging Compare tab. The view is stored as a saved graph in My Workspace. */
export function SaveComparisonDialog({ open, onOpenChange, defaultName, graph }: SaveComparisonDialogProps) {
  const [name, setName] = useState(defaultName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (open) {
      setName(defaultName);
      setError("");
      setDone(false);
    }
  }, [open, defaultName]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Enter a view name.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await saveGraph({ ...graph, title: name.trim(), description: "" });
      setDone(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "We could not save this comparison right now. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="max-w-sm">
        <form onSubmit={submit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-lavender text-brand" aria-hidden><Bookmark className="size-4" /></span>
              Save comparison
            </DialogTitle>
          </DialogHeader>
          {done ? (
            <p role="status" className="text-sm text-ink">Saved. You can find this view in My Workspace.</p>
          ) : (
            <label className="grid gap-1 text-sm font-medium text-ink">
              View name
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={200} placeholder="e.g. Q3 sourcing basket" autoFocus className="h-10 w-full rounded-lg border border-divider bg-white px-3.5 text-sm text-ink placeholder:text-ink-placeholder focus-visible:border-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/20" />
              {error && <span role="alert" className="text-sm font-normal text-red-600">{error}</span>}
            </label>
          )}
          <DialogFooter>
            {done ? (
              <Button type="button" onClick={() => onOpenChange(false)}>Close</Button>
            ) : (
              <>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save to My Workspace"}</Button>
              </>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
