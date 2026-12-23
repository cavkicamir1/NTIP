<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CartResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
   public function toArray(Request $request): array
{
    $items = $this->items->map(fn ($item) => [
        'id' => $item->id,
        'product_id' => $item->product_id,
        'name' => $item->product->name,
        'price' => (float) $item->product->price,
        'quantity' => $item->quantity,
        'subtotal' => round($item->product->price * $item->quantity, 2),
        'stock' => $item->product->stock,
    ]);

    return [
        'id' => $this->id,
        'items' => $items,
        'items_count' => $items->sum('quantity'),
        'total' => round($items->sum('subtotal'), 2),
    ];
}
}
