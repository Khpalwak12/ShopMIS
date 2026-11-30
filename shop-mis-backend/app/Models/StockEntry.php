<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StockEntry extends Model
{
    protected $fillable = [
        'factory_id',
        'bill_number',
        'entry_date',
        'notes',
    ];

    protected $casts = [
        'entry_date' => 'date',
    ];

    public function factory(): BelongsTo
    {
        return $this->belongsTo(Factory::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(StockEntryItem::class);
    }
}