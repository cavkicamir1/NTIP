"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sendRequest } from "@/lib/client-api";
import { formatPrice } from "@/lib/format";
import type { CartItem } from "@/lib/types";
import { Button } from "@/components/ui/button";

export function CartItems({ items }: { items: CartItem[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Svaka akcija zove API, pa router.refresh() ponovo učita korpu i navbar sa servera.
  async function run(path: string, method: string, body?: unknown) {
    setPending(true);
    setError(null);

    const result = await sendRequest(path, method, body);
    if (!result.ok) setError(result.message);

    router.refresh();
    setPending(false);
  }

  // Rute korpe na Laravelu prepoznaju stavku po product_id, a ne po id stavke.
  const changeQuantity = (item: CartItem, quantity: number) =>
    run(`/cart/items/${item.product_id}`, "PUT", { quantity });
  const removeItem = (item: CartItem) => run(`/cart/items/${item.product_id}`, "DELETE");
  const clearCart = () => run("/cart", "DELETE");

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <table className="w-full text-sm">
        <thead className="border-b text-left text-muted-foreground">
          <tr>
            <th className="py-2">Proizvod</th>
            <th className="py-2">Cijena</th>
            <th className="py-2">Količina</th>
            <th className="py-2 text-right">Međuzbir</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b">
              <td className="py-3">{item.name}</td>
              <td className="py-3">{formatPrice(item.price)}</td>
              <td className="py-3">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label="Smanji količinu"
                    disabled={pending || item.quantity <= 1}
                    onClick={() => changeQuantity(item, item.quantity - 1)}
                  >
                    −
                  </Button>
                  <span className="w-6 text-center">{item.quantity}</span>
                  {/* Gornju granicu provjerava Laravel i vraća poruku "Na stanju je samo X kom." */}
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label="Povećaj količinu"
                    disabled={pending}
                    onClick={() => changeQuantity(item, item.quantity + 1)}
                  >
                    +
                  </Button>
                </div>
              </td>
              <td className="py-3 text-right">{formatPrice(item.subtotal)}</td>
              <td className="py-3 text-right">
                <Button variant="ghost" size="sm" disabled={pending} onClick={() => removeItem(item)}>
                  Ukloni
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Button variant="outline" className="w-fit" disabled={pending} onClick={clearCart}>
        Isprazni korpu
      </Button>
    </div>
  );
}
