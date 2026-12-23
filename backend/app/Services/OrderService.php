<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Models\Cart;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderService
{
    public function paginateFor(User $user, int $perPage = 10): LengthAwarePaginator
    {
        $query = Order::with(['items.product', 'user:id,name,email'])->latest();

        if (! $this->isStaff($user)) {
            $query->where('user_id', $user->id);
        }

        return $query->paginate($perPage);
    }

    public function find(User $user, Order $order): Order
    {
        $this->assertCanAccess($user, $order);

        return $order->load(['items.product', 'user:id,name,email']);
    }

    public function createFromCart(User $user, array $data): Order
    {
        return DB::transaction(function () use ($user, $data) {
            $cart = Cart::with('items')->where('user_id', $user->id)->first();

            if (! $cart || $cart->items->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => ['Korpa je prazna.'],
                ]);
            }

            $order = Order::create([
                'user_id' => $user->id,
                'status' => OrderStatus::Pending,
                'total' => 0,
                'shipping_name' => trim($data['first_name']).' '.trim($data['last_name']),
                'shipping_phone' => $data['phone'],
                'shipping_address' => $data['shipping_address'],
                'shipping_city' => $data['city'],
                'shipping_postal_code' => $data['postal_code'],
            ]);

            $total = 0;

            foreach ($cart->items as $item) {
                $product = Product::whereKey($item->product_id)->lockForUpdate()->first();

                if (! $product || ! $product->is_active) {
                    throw ValidationException::withMessages([
                        'cart' => ['Jedan od proizvoda više nije dostupan.'],
                    ]);
                }

                if ($product->stock < $item->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => ["Za proizvod \"{$product->name}\" na stanju je samo {$product->stock} kom."],
                    ]);
                }

                $product->decrement('stock', $item->quantity);

                $order->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $item->quantity,
                    'price' => $product->price, // cijena u trenutku narudžbe
                ]);

                $total += $product->price * $item->quantity;
            }

            $order->update(['total' => round($total, 2)]);
            $cart->items()->delete();

            return $order->load(['items.product', 'user:id,name,email']);
        });
    }

    public function cancel(User $user, Order $order): Order
    {
        $this->assertCanAccess($user, $order);

        if ($order->status !== OrderStatus::Pending) {
            throw ValidationException::withMessages([
                'status' => ['Moguće je otkazati samo narudžbu koja je na čekanju.'],
            ]);
        }

        return $this->changeStatus($order, OrderStatus::Cancelled);
    }

    public function updateStatus(Order $order, OrderStatus $status): Order
    {
        return $this->changeStatus($order, $status);
    }

    private function changeStatus(Order $order, OrderStatus $status): Order
    {
        return DB::transaction(function () use ($order, $status) {
            $order = Order::with('items')->lockForUpdate()->findOrFail($order->id);

            if ($order->status === OrderStatus::Cancelled) {
                throw ValidationException::withMessages([
                    'status' => ['Narudžba je otkazana i više se ne može mijenjati.'],
                ]);
            }

            if ($status === OrderStatus::Cancelled) {
                foreach ($order->items as $item) {
                    Product::whereKey($item->product_id)->increment('stock', $item->quantity);
                }
            }

            $order->update(['status' => $status]);

            return $order->load(['items.product', 'user:id,name,email']);
        });
    }

    private function isStaff(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'manager']);
    }

    private function assertCanAccess(User $user, Order $order): void
    {
        if ($order->user_id !== $user->id && ! $this->isStaff($user)) {
            throw new AuthorizationException('Nemaš pristup ovoj narudžbi.');
        }
    }
}