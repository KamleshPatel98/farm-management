<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class IncomeCategory extends BaseModel
{
    protected $fillable = [
        'user_id',
        'name',
        'description',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
