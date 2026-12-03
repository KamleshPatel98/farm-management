<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LabourPaymentRequest extends FormRequest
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
        return [
            'labour_id'    => ['required', 'integer', 'exists:labours,id'],
            'payment_date' => ['required', 'date'],
            'payment_type' => [
                'required',
                Rule::in(['advance', 'wage', 'liquor', 'bonus', 'settlement']),
            ],
            'amount'       => ['required', 'numeric', 'min:0.01', 'max:99999999.99'],
            'payment_mode' => ['required', 'string', 'max:30'],
            'reference_no' => ['nullable', 'string', 'max:255'],
            'notes'        => ['nullable', 'string', 'max:5000'],
        ];
    }
}
