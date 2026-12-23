import Link from "next/link";
import { apiJson } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order, Paginated } from "@/lib/types";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { Pagination } from "@/components/pagination";
import { buttonVariants } from "@/components/ui/button";

export default async function OrdersPage({ searchParams }: PageProps<"/orders">) {
  const { page } = await searchParams;
  const currentPage = Number(typeof page === "string" ? page : "") || 1;

  const orders = await apiJson<Paginated<Order>>(`/orders?page=${currentPage}`);

  if (orders.data.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">Još nemaš narudžbi</h1>
        <Link href="/" className={buttonVariants()}>
          Idi u katalog
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Moje narudžbe</h1>

      <table className="w-full text-sm">
        <thead className="border-b text-left text-muted-foreground">
          <tr>
            <th className="py-2">Broj</th>
            <th className="py-2">Datum</th>
            <th className="py-2">Status</th>
            <th className="py-2 text-right">Ukupno</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {orders.data.map((order) => (
            <tr key={order.id} className="border-b">
              <td className="py-3">#{order.id}</td>
              <td className="py-3">{formatDate(order.created_at)}</td>
              <td className="py-3">
                <OrderStatusBadge status={order.status} />
              </td>
              <td className="py-3 text-right">{formatPrice(order.total)}</td>
              <td className="py-3 text-right">
                <Link href={`/orders/${order.id}`} className="underline-offset-4 hover:underline">
                  Detalji
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Pagination
        currentPage={orders.meta.current_page}
        lastPage={orders.meta.last_page}
        hrefFor={(p) => `/orders?page=${p}`}
      />
    </div>
  );
}
