<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Any authenticated user can create a booking
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'provider_id' => [
                'required', 
                'integer', 
                Rule::exists('users', 'id')->where(function ($query) {
                    $query->where('role', 'provider');
                }),
            ],
            'service_category_id' => ['required', 'integer', 'exists:categories,id'],
            'scheduled_at' => ['required', 'date', 'after:now'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'booking_mode' => ['required', 'string', Rule::in([
                'online_meeting', 'physical_meeting', 'home_visit', 'online_consultation',
            ])],
            // Optional: location validation if sending coordinates
            'lat' => ['nullable', 'required_with:lng', 'numeric', 'between:-90,90'],
            'lng' => ['nullable', 'required_with:lat', 'numeric', 'between:-180,180'],
            'tx_ref' => ['nullable', 'string'],
            'transaction_id' => ['nullable', 'string'], // Flutterwave transaction ID for verification
        ];
    }
}
