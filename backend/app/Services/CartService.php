<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class CartService
{
    public function get(User $user): Cart
    {
        return $this->cartFor($user)->load('items.product');
    }

    public function addItem(User $user, int $productId, int $quantity): Cart
    {
        $cart = $this->cartFor($user);
        $product = Product::where('is_active', true)->findOrFail($productId);

        $item = $cart->items()->where('product_id', $product->id)->first();
        $newQuantity = ($item?->quantity ?? 0) + $quantity;

        $this->assertInStock($product, $newQuantity);

        if ($item) {
            $item->update(['quantity' => $newQuantity]);
        } else {
            $cart->items()->create([
                'product_id' => $product->id,
                'quantity' => $quantity,
            ]);
        }

        return $this->get($user);
    }

    public function updateItem(User $user, int $productId, int $quantity): Cart
    {
        $item = $this->findItem($user, $productId);

        $this->assertInStock($item->product, $quantity);

        $item->update(['quantity' => $quantity]);

        return $this->get($user);
    }

    public function removeItem(User $user, int $productId): Cart
    {
        $this->findItem($user, $productId)->delete();

        return $this->get($user);
    }

    public function clear(User $user): Cart
    {
        $this->cartFor($user)->items()->delete();

        return $this->get($user);
    }

    private function cartFor(User $user): Cart
    {
        return Cart::firstOrCreate(['user_id' => $user->id]);
    }

    private function assertInStock(Product $product, int $quantity): void
    {
        if ($quantity > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => ["Na stanju je samo {$product->stock} kom."],
            ]);
        }
    }

    private function findItem(User $user, int $productId): CartItem
    {
        return $this->cartFor($user)
            ->items()
            ->where('product_id', $productId)
            ->with('product')
            ->first()
            ?? throw new NotFoundHttpException('Proizvod nije u tvojoj korpi.');
    }
}