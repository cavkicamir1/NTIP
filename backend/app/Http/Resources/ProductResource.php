<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class ProductResource extends JsonResource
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
        'name' => $this->name,
        'slug' => $this->slug,
        'description' => $this->description,
        'brand' => $this->brand,
        'price' => (float) $this->price,
        'stock' => $this->stock,
        'image' => $this->image,
        'image_url' => $this->imageUrl(),
        'is_active' => $this->is_active,
        'category' => $this->whenLoaded('category', fn () => [
            'id' => $this->category->id,
            'name' => $this->category->name,
        ]),
    ];
}

    /**
     * Pun URL slike: uploadovane slike (products/abc.jpg) idu preko asset(),
     * a putanje koje počinju sa "/" ili "http" vraćaju se nepromijenjene.
     */
    private function imageUrl(): ?string
    {
        if (! $this->image) {
            return null;
        }

        if (Str::startsWith($this->image, ['/', 'http'])) {
            return $this->image;
        }

        return asset('storage/'.$this->image);
    }
}
