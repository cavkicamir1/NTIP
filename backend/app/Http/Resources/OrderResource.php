<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
  public function toArray(Request $request): array
{
    return [
        'id' => $this->id,
        'status' => $this->status->value,
        'total' => (float) $this->total,
        'shipping_address' => $this->shipping_address,
        // Starije narudžbe imaju samo adresu; ostala polja su tada null.
        'shipping' => [
            'name' => $this->shipping_name,
            'phone' => $this->shipping_phone,
            'address' => $this->shipping_address,
            'city' => $this->shipping_city,
            'postal_code' => $this->shipping_postal_code,
        ],
        'created_at' => $this->created_at?->toIso8601String(),
        'user' => $this->whenLoaded('user', fn () => [
            'id' => $this->user->id,
            'name' => $this->user->name,
            'email' => $this->user->email,
        ]),
        'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
            'product_id' => $item->product_id,
            'name' => $item->product?->name,
            'quantity' => $item->quantity,
            'price' => (float) $item->price,
            'subtotal' => round($item->price * $item->quantity, 2),
        ])),
    ];
}
}
