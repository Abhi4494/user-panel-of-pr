import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@procure-resource/ui";
import { formatMoney } from "@/features/price-intelligence/lib/format";
import type { ProductInfo } from "@/features/price-intelligence/services/productInfo";

/** Looks of the editor's HTML (headings, lists, links) inside the dialog. */
const richText =
  "text-sm leading-relaxed text-ink/80 [&_a]:text-brand [&_a]:underline [&_h2]:mt-4 [&_h2]:font-semibold [&_h2]:text-ink [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-ink [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-2 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:list-disc [&_ul]:pl-6";
const cell = "border border-divider px-3 py-2 align-top text-left";

interface ChartInfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  info: ProductInfo;
  price: number;
  unit: string;
  currency: string;
}

/** The "i" button of the chart: product, current price, category and the product description with its "Product Details" table (as the old panel's Chart Info). */
export function ChartInfoDialog({ open, onOpenChange, info, price, unit, currency }: ChartInfoDialogProps) {
  const lines = [["Category", info.category], ["Sub Category", info.subCategory], ["Description", info.description]].filter(([, v]) => v);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-4xl flex-col">
        <DialogHeader>
          <DialogTitle>Chart Info</DialogTitle>
          <DialogDescription className="sr-only">About {info.name}</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <p className="text-base font-semibold text-ink">{info.name}</p>
          <p className="mt-1 text-sm text-ink-muted">Current Price : {formatMoney(price, currency)} / {unit}</p>
          {lines.map(([label, value]) => (
            <p key={label} className="mt-1 text-sm text-ink-muted">{label} : {value}</p>
          ))}
          <div className={richText}>
            {info.before && <div dangerouslySetInnerHTML={{ __html: info.before }} />}
            {info.details.length > 0 && (
              <>
                <h3>{info.name} Product Details</h3>
                <table className="mt-2 w-full border-collapse text-sm text-ink">
                  <thead>
                    <tr>
                      <th className={`${cell} w-1/5 font-semibold`}>Report Features</th>
                      <th className={`${cell} font-semibold`}>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {info.details.map((row) => (
                      <tr key={row.label}>
                        <th scope="row" className={`${cell} font-semibold`}>{row.label}</th>
                        <td className={`${cell} font-normal`} dangerouslySetInnerHTML={{ __html: row.html }} />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
            {info.after && <div dangerouslySetInnerHTML={{ __html: info.after }} />}
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Ok</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
