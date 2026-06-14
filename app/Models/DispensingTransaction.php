<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DispensingTransaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'transaction_no',
        'patient_id',
        'date_dispensed',
        'pharmacist_id',
        'remarks',
        'notes',
    ];

    protected $casts = [
        'date_dispensed' => 'date',
    ];

    /**
     * Relationship with Patient.
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    /**
     * Relationship with User (Pharmacist).
     */
    public function pharmacist(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pharmacist_id');
    }

    /**
     * Relationship with DispensingItem.
     */
    public function items(): HasMany
    {
        return $this->hasMany(DispensingItem::class);
    }
}
