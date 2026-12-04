<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Expense extends BaseModel
{
    protected $fillable = [
        'user_id',
        'expense_category_id',
        'field_crop_id',
        'expense_date',
        'title',
        'amount',
        'vendor_name',
        'payment_mode',
        'reference_no',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'expense_date' => 'date',
            'amount' => 'decimal:2',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function category()
    {
        return $this->belongsTo(ExpenseCategory::class, 'expense_category_id');
    }

    public function fieldCrop()
    {
        return $this->belongsTo(FieldCrop::class);
    }
}
