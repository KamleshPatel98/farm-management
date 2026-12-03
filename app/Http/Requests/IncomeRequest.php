<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IncomeRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $userId = $this->user()?->id;

        return [
            'income_category_id' => [
                'required',
                'integer',
                Rule::exists('income_categories', 'id')
                    ->where(fn($query) => $query->where('user_id', $userId)),
            ],
            'field_crop_id' => [
                'nullable',
                'integer',
                Rule::exists('field_crops', 'id')
                    ->where(fn($query) => $query->where('user_id', $userId)),
            ],
            'income_date'  => ['required', 'date'],
            'title'        => ['required', 'string', 'max:255'],
            'amount'       => ['required', 'numeric', 'min:0.01', 'max:9999999999.99'],
            'source_name'  => ['nullable', 'string', 'max:255'],
            'payment_mode' => ['nullable', 'string', 'max:30'],
            'reference_no' => ['nullable', 'string', 'max:255'],
            'description'  => ['nullable', 'string', 'max:5000'],
        ];
    }
}
