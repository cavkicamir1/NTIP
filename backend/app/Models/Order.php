<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Enums\OrderStatus;

class Order extends Model
{
    protected $fillable = [
        'user_id',
        'status',
        'total',
        'shipping_address',
        'shipping_name',
        'shipping_phone',
        'shipping_city',
        'shipping_postal_code',
    ];
public function user() { return $this->belongsTo(User::class); }
public function items() { return $this->hasMany(OrderItem::class); }



protected $casts = [
    'status' => OrderStatus::class,
    'total' => 'decimal:2',
];
}
