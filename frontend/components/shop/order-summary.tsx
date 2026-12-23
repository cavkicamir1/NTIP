import { formatPrice } from "@/lib/format";
import type { CartItem } from "@/lib/types";

/** Sažetak narudžbe pored forme: stavke, količine, međuzbirovi i ukupno. */
export function OrderSummary({ items, total }: { items: CartItem[]; total: number }) {
  return (
    <section aria-labelledby="order-summary" className="flex flex-col gap-4 rounded-lg border bg-muted/40 p-4">
      <h2 id="order-summary" className="text-lg font-semibold">
        Sažetak narudžbe
      </h2>

      <ul className="flex flex-col gap-3 text-sm">
        {items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-4">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-muted-foreground tabular-nums">
                {item.quantity} × {formatPrice(item.price)}
              </p>
            </div>
            <span className="tabular-nums">{formatPrice(item.subtotal)}</span>
          </li>
        ))}
      </ul>

      <div className="flex items-baseline justify-between border-t pt-4">
        <span className="font-semibold">Ukupno</span>
        <span className="text-2xl font-bold text-primary tabular-nums">{formatPrice(total)}</span>
      </div>
    </section>
  );
}
