<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Production extends BaseModel
{
    protected $fillable = [
        'user_id',
        'field_crop_id',
        'harvest_date',
        'quantity',
        'unit',
        'quality',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'harvest_date' => 'date',
            'quantity' => 'decimal:3',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function fieldCrop()
    {
        return $this->belongsTo(FieldCrop::class);
    }
}
