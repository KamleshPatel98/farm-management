<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Sale extends BaseModel
{
    protected $fillable = [
        'user_id',
        'customer_id',
        'sale_type',
        'buyer_name',
        'invoice_number',
        'sale_date',
        'subtotal',
        'discount',
        'total_amount',
        'paid_amount',
        'due_amount',
        'payment_mode',
        'payment_status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'sale_date'    => 'date',
            'subtotal'     => 'decimal:2',
            'discount'     => 'decimal:2',
            'total_amount' => 'decimal:2',
            'paid_amount'     => 'decimal:2',
            'due_amount' => 'decimal:2',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }

    public function items()
    {
        return $this->hasMany(SaleItem::class, 'sale_id');
    }

    public function payments()
    {
        return $this->hasMany(SalePayment::class, 'sale_id');
    }
}
