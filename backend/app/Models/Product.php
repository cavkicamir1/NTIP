<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;


class Product extends Model
{
    /** @use HasFactory<\Database\Factories\ProductFactory> */
    use HasFactory;
    use SoftDeletes;

    protected $fillable =
     ['category_id',
     'name',
     'slug',
     'description',
     'brand',
     'price',
     'stock',
     'image',
     'is_active'];

public function category() 
{ return $this->belongsTo(Category::class);
 }
}
