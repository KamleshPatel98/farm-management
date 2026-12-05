<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Customer extends BaseModel
{
    protected $fillable = ['user_id', 'name', 'mobile', 'address', 'is_active'];

    protected function casts()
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
