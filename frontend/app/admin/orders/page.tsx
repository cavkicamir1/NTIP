import { apiJson } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { AdminOrder, Paginated } from "@/lib/types";
import { Pagination } from "@/components/pagination";
import { OrdersManager } from "@/components/admin/orders-manager";

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const { page } = await searchParams;
  const currentPage = Number(typeof page === "string" ? page : "") || 1;

  // Ista ruta kao za kupca: Laravel adminu i manageru vraća sve narudžbe, s kupcem.
  const orders = await apiJson<Paginated<AdminOrder>>(`/orders?page=${currentPage}`);

  // Datum formatiramo na serveru, da tekst bude isti i u pregledniku.
  const rows = orders.data.map((order) => ({ ...order, dateLabel: formatDate(order.created_at) }));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Narudžbe</h1>
      <OrdersManager orders={rows} />
      <Pagination
        currentPage={orders.meta.current_page}
        lastPage={orders.meta.last_page}
        hrefFor={(p) => `/admin/orders?page=${p}`}
      />
    </div>
  );
}
