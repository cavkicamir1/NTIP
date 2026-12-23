<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ShopSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Obuća' => [
                ['Nike Air Zoom', 'Nike', 129.90],
                ['Adidas Runfalcon', 'Adidas', 79.90],
            ],
            'Odjeća' => [
                ['Puma sportska majica', 'Puma', 29.90],
                ['Under Armour trenerka', 'Under Armour', 89.90],
            ],
            'Fitness' => [
                ['Set bučica 2x10kg', 'Domyos', 59.90],
                ['Yoga prostirka', 'Decathlon', 19.90],
            ],
            'Lopte' => [
                ['Nogometna lopta', 'Adidas', 24.90],
                ['Košarkaška lopta', 'Spalding', 34.90],
            ],
        ];

        foreach ($categories as $categoryName => $products) {
            $category = Category::firstOrCreate(
                ['slug' => Str::slug($categoryName)],
                ['name' => $categoryName]
            );

            foreach ($products as [$name, $brand, $price]) {
                Product::firstOrCreate(
                    ['slug' => Str::slug($name)],
                    [
                        'category_id' => $category->id,
                        'name' => $name,
                        'brand' => $brand,
                        'price' => $price,
                        'stock' => rand(5, 50),
                        'description' => 'Opis proizvoda ' . $name,
                    ]
                );
            }
        }
    }
}