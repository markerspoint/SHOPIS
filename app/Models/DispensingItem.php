<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DispensingItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'dispensing_transaction_id',
        'medicine_id',
        'quantity',
    ];

    /**
     * Relationship with DispensingTransaction.
     */
    public function transaction(): BelongsTo
    {
        return $this->belongsTo(DispensingTransaction::class, 'dispensing_transaction_id');
    }

    /**
     * Relationship with Medicine.
     */
    public function medicine(): BelongsTo
    {
        return $this->belongsTo(Medicine::class);
    }
}
