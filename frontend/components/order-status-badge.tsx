import type { OrderStatus } from "@/lib/types";

export const ORDER_STATUSES: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: "Na čekanju", className: "bg-warning/15 text-warning" },
  paid: { label: "Plaćeno", className: "bg-secondary/10 text-secondary" },
  shipped: { label: "Poslano", className: "bg-primary/15 text-primary" },
  delivered: { label: "Isporučeno", className: "bg-success/15 text-success" },
  cancelled: { label: "Otkazano", className: "bg-destructive/10 text-destructive" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, className } = ORDER_STATUSES[status];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{label}</span>;
}
