import { apiJson } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { OrderStatus, Statistics } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { SalesChart } from "@/components/admin/sales-chart";
import { TopProductsChart } from "@/components/admin/top-products-chart";

export default async function AdminDashboardPage() {
  // Podaci se dohvataju na serveru, a grafovi (client komponente) ih dobiju kao props.
  const stats = await apiJson<Statistics>("/admin/statistics");
  const { summary } = stats;

  const cards = [
    { label: "Prihod", value: formatPrice(summary.revenue), note: "bez otkazanih narudžbi" },
    { label: "Narudžbe", value: summary.orders_count },
    { label: "Korisnici", value: summary.users_count },
    { label: "Proizvodi", value: summary.products_count },
    { label: "Malo zaliha", value: summary.low_stock_count, note: "5 kom. ili manje" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardHeader>
              <CardDescription>{card.label}</CardDescription>
              <CardTitle className="text-2xl">{card.value}</CardTitle>
              {card.note && <p className="text-xs text-muted-foreground">{card.note}</p>}
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Prodaja po mjesecima</CardTitle>
            <CardDescription>Prihod u KM, zadnjih 12 mjeseci</CardDescription>
          </CardHeader>
          <CardContent>
            <SalesChart data={stats.sales_by_month} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top proizvodi</CardTitle>
            <CardDescription>Prodana količina</CardDescription>
          </CardHeader>
          <CardContent>
            <TopProductsChart data={stats.top_products} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Narudžbe po statusu</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-wrap gap-6">
            {(Object.entries(stats.orders_by_status) as [OrderStatus, number][]).map(([status, count]) => (
              <li key={status} className="flex items-center gap-2">
                <OrderStatusBadge status={status} />
                <span className="font-semibold">{count}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
