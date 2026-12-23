<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class StatisticsService
{
    public function dashboard(): array
    {
        return [
            'summary' => $this->summary(),
            'sales_by_month' => $this->salesByMonth(),
            'top_products' => $this->topProducts(),
            'orders_by_status' => $this->ordersByStatus(),
        ];
    }

    private function summary(): array
    {
        $cancelled = OrderStatus::Cancelled->value;

        return [
            'revenue' => (float) Order::where('status', '!=', $cancelled)->sum('total'),
            'orders_count' => Order::count(),
            'users_count' => User::count(),
            'products_count' => Product::count(),
            'low_stock_count' => Product::where('stock', '<=', 5)->count(),
        ];
    }

    private function salesByMonth(): array
    {
        return DB::table('orders')
            ->where('status', '!=', OrderStatus::Cancelled->value)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->selectRaw("to_char(created_at, 'YYYY-MM') as month, COUNT(*) as orders, SUM(total) as revenue")
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(fn ($row) => [
                'month' => $row->month,
                'orders' => (int) $row->orders,
                'revenue' => (float) $row->revenue,
            ])
            ->all();
    }

    private function topProducts(int $limit = 5): array
    {
        return DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('products', 'products.id', '=', 'order_items.product_id')
            ->where('orders.status', '!=', OrderStatus::Cancelled->value)
            ->selectRaw('products.id, products.name, SUM(order_items.quantity) as total_quantity, SUM(order_items.quantity * order_items.price) as revenue')
            ->groupBy('products.id', 'products.name')
            ->orderByDesc('total_quantity')
            ->limit($limit)
            ->get()
            ->map(fn ($row) => [
                'id' => $row->id,
                'name' => $row->name,
                'total_quantity' => (int) $row->total_quantity,
                'revenue' => (float) $row->revenue,
            ])
            ->all();
    }

    private function ordersByStatus(): array
    {
        $counts = DB::table('orders')
            ->select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        $result = [];
        foreach (OrderStatus::cases() as $status) {
            $result[$status->value] = (int) ($counts[$status->value] ?? 0);
        }

        return $result;
    }
}