<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockEntryColor extends Model
{
    protected $fillable = [
        'stock_entry_item_id',
        'color_id',
        'quantity',
        'remaining_quantity',
    ];

    public function stockEntryItem(): BelongsTo
    {
        return $this->belongsTo(StockEntryItem::class);
    }

    public function color(): BelongsTo
    {
        return $this->belongsTo(Color::class);
    }
}