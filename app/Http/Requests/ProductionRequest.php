<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductionRequest extends FormRequest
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
            'field_crop_id' => [
                'nullable',
                'integer',
                Rule::exists('field_crops', 'id')
                    ->where(fn($query) => $query->where('user_id', $userId)),
            ],
            'harvest_date'  => ['required', 'date'],
            'quantity'       => ['required', 'numeric', 'min:0.01', 'max:9999999999.99'],
            'unit'  => ['required', 'string', 'max:30'],
            'quality' => ['nullable', 'string', 'max:255'],
            'reference_no' => ['nullable', 'string', 'max:255'],
            'notes'  => ['nullable', 'string', 'max:5000'],
        ];
    }
}
