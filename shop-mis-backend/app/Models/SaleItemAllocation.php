<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SaleItemAllocation extends Model
{
    protected $fillable = [
        'sale_item_id',
        'stock_entry_item_id',
        'stock_entry_color_id',
        'quantity',
        'cost_price',
        'cost_amount',
    ];

    public function saleItem(): BelongsTo
    {
        return $this->belongsTo(SaleItem::class);
    }

    public function stockEntryItem(): BelongsTo
    {
        return $this->belongsTo(StockEntryItem::class);
    }

    public function stockEntryColor(): BelongsTo
    {
        return $this->belongsTo(StockEntryColor::class);
    }
}