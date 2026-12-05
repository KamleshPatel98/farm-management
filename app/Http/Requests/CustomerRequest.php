<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class CustomerRequest extends FormRequest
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
        $customerId = $this->route('customer')?->id;

        return [
            'name'      => ['required', 'string', 'max:255'],
            'mobile'    => [
                'required',
                'numeric',
                'digits:10',
                Rule::unique('customers', 'mobile')
                    ->where(fn($query) => $query->where('user_id', Auth::id()))
                    ->ignore($customerId),
            ],
            'address'   => ['nullable', 'string'],
            'is_active' => ['required', 'boolean'],
        ];
    }
}
