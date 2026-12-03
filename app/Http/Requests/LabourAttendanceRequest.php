<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LabourAttendanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $labourAttendance = $this->route('labour_attendance')
            ?? $this->route('labour-attendance');
        $attendanceId = is_object($labourAttendance)
            ? $labourAttendance->id
            : $labourAttendance;

        $uniqueLabourDate = Rule::unique('labour_attendances', 'labour_id')
            ->where(function ($query) {
                if ($this->filled('work_date')) {
                    $query->whereDate('work_date', $this->input('work_date'));
                }
            });

        if ($attendanceId) {
            $uniqueLabourDate->ignore($attendanceId);
        }

        return [
            'labour_id' => [
                'required',
                'exists:labours,id',
                $uniqueLabourDate,
            ],
            'field_id'      => ['nullable', 'exists:fields,id'],
            'field_crop_id' => ['nullable', 'exists:field_crops,id'],
            'work_date'     => ['required', 'date'],
            'status'        => ['required', Rule::in(['present', 'half_day', 'absent'])],
            'wage_rate'     => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'total_amount'  => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'notes'         => ['nullable', 'string', 'max:5000'],
        ];
    }

    public function messages(): array
    {
        return [
            'labour_id.unique' => 'Attendance for this labour on the selected work date already exists.',
        ];
    }
}
