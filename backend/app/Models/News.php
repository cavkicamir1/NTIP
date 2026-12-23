<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class News extends Model
{
    /** @use HasFactory<\Database\Factories\NewsFactory> */
    use HasFactory;

    protected $table = 'news';
protected $fillable = ['author_id', 'title', 'content', 'published_at'];
protected $casts = ['published_at' => 'datetime'];
public function author() { return $this->belongsTo(User::class, 'author_id'); }
}
