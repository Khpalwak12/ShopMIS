<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StockEntryItem extends Model
{
    protected $fillable = [
        'stock_entry_id',
        'design_id',
        'cost_price',
        'total_quantity',
        'remaining_quantity',
    ];

    public function stockEntry(): BelongsTo
    {
        return $this->belongsTo(StockEntry::class);
    }

    public function design(): BelongsTo
    {
        return $this->belongsTo(Design::class);
    }

    public function colors(): HasMany
    {
        return $this->hasMany(StockEntryColor::class);
    }
}