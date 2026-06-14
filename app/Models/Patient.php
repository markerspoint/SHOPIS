<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Patient extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'address', 'phone'];

    /**
     * Relationship with DispensingTransaction.
     */
    public function dispensingTransactions(): HasMany
    {
        return $this->hasMany(DispensingTransaction::class);
    }
}
