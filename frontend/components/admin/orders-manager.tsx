"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sendRequest } from "@/lib/client-api";
import { formatPrice } from "@/lib/format";
import type { AdminOrder, OrderStatus } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { NoticeAlert, type Notice } from "@/components/admin/notice";
import { ORDER_STATUSES, OrderStatusBadge } from "@/components/order-status-badge";

type OrderRow = AdminOrder & { dateLabel: string };

export function OrdersManager({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);

  async function changeStatus(order: OrderRow, status: OrderStatus) {
    setPendingId(order.id);
    const result = await sendRequest(`/orders/${order.id}/status`, "PUT", { status });
    setNotice(
      result.ok
        ? { type: "success", text: `Status narudžbe #${order.id} je promijenjen u „${ORDER_STATUSES[status].label}”.` }
        : { type: "error", text: result.message },
    );
    setPendingId(null);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <NoticeAlert notice={notice} />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Broj</TableHead>
            <TableHead>Kupac</TableHead>
            <TableHead>Datum</TableHead>
            <TableHead className="text-right">Ukupno</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Promjena statusa</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                Nema narudžbi.
              </TableCell>
            </TableRow>
          )}
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell>#{order.id}</TableCell>
              <TableCell>
                <div>{order.user?.name}</div>
                <div className="text-xs text-muted-foreground">{order.user?.email}</div>
              </TableCell>
              <TableCell>{order.dateLabel}</TableCell>
              <TableCell className="text-right">{formatPrice(order.total)}</TableCell>
              <TableCell>
                <OrderStatusBadge status={order.status} />
              </TableCell>
              <TableCell>
                {/* Otkazana narudžba se više ne mijenja (Laravel bi vratio 422). */}
                <Select
                  value={order.status}
                  onValueChange={(value) => changeStatus(order, value as OrderStatus)}
                  disabled={order.status === "cancelled" || pendingId === order.id}
                >
                  <SelectTrigger className="w-40" aria-label={`Status narudžbe #${order.id}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(ORDER_STATUSES) as OrderStatus[]).map((status) => (
                      <SelectItem key={status} value={status}>
                        {ORDER_STATUSES[status].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
