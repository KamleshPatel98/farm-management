<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class LabourRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return Auth::check();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $userId = $this->user()?->id;
        $labourId = $this->route('labour')?->id;

        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('labours', 'name')
                    ->where(fn($query) => $query->where('user_id', $userId))
                    ->ignore($labourId),
            ],
            'mobile' => ['nullable', 'numeric', 'digits:10'],
            'address' => ['nullable', 'string', 'max:255'],
            'default_daily_wage' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'is_active' => ['required', 'boolean'],
        ];
    }
}
