<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DesignItem extends Model
{
    protected $fillable = [
        'design_type_id',
        'name',
        'notes',
    ];

    public function designType(): BelongsTo
    {
        return $this->belongsTo(Design::class, 'design_type_id');
    }

    public function stockEntryItems(): HasMany
    {
        return $this->hasMany(StockEntryItem::class);
    }

    public function saleItems(): HasMany
    {
        return $this->hasMany(SaleItem::class);
    }
}
