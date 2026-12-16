import { useState } from "react";
import { Check } from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@procure-resource/ui";
import { WORKSPACES } from "@/data/content";

interface AddToDashboardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productName: string;
}

export function AddToDashboardDialog({ open, onOpenChange, productName }: AddToDashboardDialogProps) {
  const [target, setTarget] = useState(WORKSPACES[0]!.id);
  const [done, setDone] = useState(false);

  const close = (next: boolean) => {
    if (!next) setDone(false);
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add to Dashboard</DialogTitle>
          <DialogDescription>
            Pin <strong className="font-semibold text-ink">{productName}</strong> to one of your dashboards in My Space.
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <p className="flex items-center gap-2 rounded-lg bg-success-subtle px-3 py-3 text-sm font-medium text-emerald-700" role="status">
            <Check className="size-4" aria-hidden /> Added to “{WORKSPACES.find((w) => w.id === target)?.name}”.
          </p>
        ) : (
          <div className="grid gap-1.5">
            <label htmlFor="dash-target" className="text-xs font-medium text-ink-muted">
              Dashboard
            </label>
            <Select value={target} onValueChange={setTarget}>
              <SelectTrigger id="dash-target">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WORKSPACES.map((w) => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => close(false)}>
            {done ? "Close" : "Cancel"}
          </Button>
          {!done && <Button onClick={() => setDone(true)}>Add to Dashboard</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
