<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LabourPayment extends BaseModel
{
    protected $fillable = [
        'user_id',
        'labour_id',
        'payment_date',
        'payment_type',
        'amount',
        'payment_mode',
        'reference_no',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'payment_date' => 'date',
            'amount'       => 'decimal:2',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function labour()
    {
        return $this->belongsTo(Labour::class);
    }
}
