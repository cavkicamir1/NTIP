import Link from "next/link";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order, Single } from "@/lib/types";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { CancelOrderButton } from "@/components/shop/cancel-order-button";

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const { created } = await searchParams;

  if (!/^\d+$/.test(id)) notFound();

  const res = await apiFetch(`/orders/${id}`);
  // 404: ne postoji; 403: tuđa narudžba. U oba slučaja korisnik vidi 404.
  if (res.status === 404 || res.status === 403) notFound();
  if (!res.ok) throw new Error(`API /orders/${id} je vratio status ${res.status}.`);

  const { data: order } = (await res.json()) as Single<Order>;
  const { shipping } = order;
  const cityLine = [shipping.postal_code, shipping.city].filter(Boolean).join(" ");

  return (
    <div className="flex flex-col gap-6">
      <Link href="/orders" className="text-sm text-muted-foreground hover:underline">
        ← Sve narudžbe
      </Link>

      {created === "1" && (
        <p role="status" className="rounded-md bg-success/10 px-4 py-3 text-sm text-success">
          Narudžba je uspješno kreirana. Hvala na kupovini!
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">Narudžba #{order.id}</h1>
        <OrderStatusBadge status={order.status} />
      </div>

      <dl className="grid gap-1 text-sm sm:grid-cols-[10rem_1fr]">
        <dt className="text-muted-foreground">Datum</dt>
        <dd>{formatDate(order.created_at)}</dd>
        {/* Starije narudžbe nemaju primaoca ni telefon, pa se ti redovi ne prikazuju. */}
        {shipping.name && (
          <>
            <dt className="text-muted-foreground">Primalac</dt>
            <dd>{shipping.name}</dd>
          </>
        )}
        {shipping.phone && (
          <>
            <dt className="text-muted-foreground">Telefon</dt>
            <dd>{shipping.phone}</dd>
          </>
        )}
        <dt className="text-muted-foreground">Adresa dostave</dt>
        <dd>
          {shipping.address}
          {cityLine && <span className="block">{cityLine}</span>}
        </dd>
        <dt className="text-muted-foreground">Ukupna cijena</dt>
        <dd className="font-semibold">{formatPrice(order.total)}</dd>
      </dl>

      <table className="w-full text-sm">
        <thead className="border-b text-left text-muted-foreground">
          <tr>
            <th className="py-2">Proizvod</th>
            <th className="py-2">Cijena</th>
            <th className="py-2">Količina</th>
            <th className="py-2 text-right">Međuzbir</th>
          </tr>
        </thead>
        <tbody>
          {order.items?.map((item) => (
            <tr key={item.product_id} className="border-b">
              <td className="py-3">{item.name ?? "Proizvod više ne postoji"}</td>
              <td className="py-3">{formatPrice(item.price)}</td>
              <td className="py-3">{item.quantity}</td>
              <td className="py-3 text-right">{formatPrice(item.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="text-right text-lg">
        Ukupno: <span className="font-semibold">{formatPrice(order.total)}</span>
      </p>

      {order.status === "pending" && <CancelOrderButton orderId={order.id} />}
    </div>
  );
}
