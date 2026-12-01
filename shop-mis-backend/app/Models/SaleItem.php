<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SaleItem extends Model
{
    protected $fillable = [
        'sale_id',
        'design_item_id',
        'quantity',
        'selling_price',
        'total_amount',
    ];

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }

    public function designItem(): BelongsTo
    {
        return $this->belongsTo(DesignItem::class);
    }

    public function colors(): HasMany
    {
        return $this->hasMany(SaleItemColor::class);
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(SaleItemAllocation::class);
    }
}
