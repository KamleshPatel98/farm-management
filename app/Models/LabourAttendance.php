<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LabourAttendance extends Model
{
    protected $fillable = [
        'user_id',
        'labour_id',
        'field_id',
        'field_crop_id',
        'work_date',
        'status',
        'wage_rate',
        'total_amount',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'work_date'    => 'date',
            'wage_rate'    => 'decimal:2',
            'total_amount' => 'decimal:2',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (LabourAttendance $attendance) {
            // Auto-calculate total_amount when wage_rate is provided and total_amount isn't explicitly overridden
            if ($attendance->isDirty(['status', 'wage_rate']) && ! $attendance->isDirty('total_amount')) {
                $multiplier = match ($attendance->status) {
                    'present'  => 1.0,
                    'half_day' => 0.5,
                    'absent'   => 0.0,
                    default    => 0.0,
                };

                $attendance->total_amount = round((float) $attendance->wage_rate * $multiplier, 2);
            }
        });
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function labour()
    {
        return $this->belongsTo(Labour::class);
    }

    public function field()
    {
        return $this->belongsTo(Field::class);
    }

    public function fieldCrop()
    {
        return $this->belongsTo(FieldCrop::class);
    }
}
