<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Builder;

class Medicine extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'generic_name',
        'category',
        'unit',
        'current_stock',
        'reorder_level',
        'status',
    ];

    /**
     * Scope to only include active medicines.
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 'active');
    }

    /**
     * Relationship with StockMovement.
     */
    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    /**
     * Relationship with DispensingItem.
     */
    public function dispensingItems(): HasMany
    {
        return $this->hasMany(DispensingItem::class);
    }

    /**
     * Check if medicine is low stock.
     */
    public function getIsLowStockAttribute(): bool
    {
        return $this->current_stock > 0 && $this->current_stock <= $this->reorder_level;
    }

    /**
     * Check if medicine is out of stock.
     */
    public function getIsOutOfStockAttribute(): bool
    {
        return $this->current_stock <= 0;
    }
}
