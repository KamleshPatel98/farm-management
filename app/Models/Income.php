<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Income extends BaseModel
{
    protected $fillable = [
        'user_id',
        'income_category_id',
        'field_crop_id',
        'income_date',
        'title',
        'amount',
        'source_name',
        'payment_mode',
        'reference_no',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'income_date' => 'date',
            'amount' => 'decimal:2',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function incomeCategory()
    {
        return $this->belongsTo(IncomeCategory::class);
    }

    public function fieldCrop()
    {
        return $this->belongsTo(FieldCrop::class);
    }
}
