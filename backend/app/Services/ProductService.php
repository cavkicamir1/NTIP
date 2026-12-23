<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;


class ProductService
{
    public function paginate(array $filters = [], int $perPage = 12): LengthAwarePaginator
    {
        return Product::with('category')
            ->where('is_active', true)
            ->when($filters['category_id'] ?? null, fn ($q, $v) => $q->where('category_id', $v))
            ->when($filters['search'] ?? null, fn ($q, $v) => $q->where('name', 'ilike', "%{$v}%"))
            ->latest()
            ->paginate($perPage);
    }

    public function create(array $data): Product
    {
        $data['slug'] = $this->uniqueSlug($data['name']);

        return Product::create($data)->load('category');
    }

    public function update(Product $product, array $data): Product
    {
        if (isset($data['name']) && $data['name'] !== $product->name) {
            $data['slug'] = $this->uniqueSlug($data['name'], $product->id);
        }

        $product->update($data);

        return $product->load('category');
    }

    /**
     * Sprema sliku u storage/app/public/products i briše staru (ako je bila uploadovana).
     */
    public function updateImage(Product $product, UploadedFile $image): Product
    {
        $oldImage = $product->image;

        $path = $image->store('products', 'public');
        $product->update(['image' => $path]);

        // Vanjske i apsolutne putanje (npr. iz seedera) nisu naše datoteke, pa ih ne diramo.
        if ($oldImage && ! Str::startsWith($oldImage, ['/', 'http']) && $oldImage !== $path) {
            Storage::disk('public')->delete($oldImage);
        }

        return $product->load('category');
    }

    public function delete(Product $product): void
    {
         if ($product->trashed()) {
        throw new UnprocessableEntityHttpException('Proizvod je već obrisan.');
    }

    $product->delete();
    }

    private function uniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $slug = Str::slug($name);
        $original = $slug;
        $i = 1;

      while (Product::withTrashed()->where('slug', $slug)->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = $original . '-' . $i++;
        }

        return $slug;
    }
}