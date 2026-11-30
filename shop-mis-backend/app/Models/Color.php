<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Color extends Model
{
    protected $fillable = [
        'name',
    ];

    public function stockEntryColors(): HasMany
    {
        return $this->hasMany(StockEntryColor::class);
    }

    public function saleItemColors(): HasMany
    {
        return $this->hasMany(SaleItemColor::class);
    }
}
