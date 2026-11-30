<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SaleItemColor extends Model
{
    protected $fillable = [
        'sale_item_id',
        'color_id',
        'quantity',
    ];

    public function saleItem(): BelongsTo
    {
        return $this->belongsTo(SaleItem::class);
    }

    public function color(): BelongsTo
    {
        return $this->belongsTo(Color::class);
    }
}