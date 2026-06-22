<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBookingStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        $booking = $this->route('booking');
        
        // Only the assigned provider can accept/reject/complete
        return $this->user()->id === $booking->provider_id;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', 'string', Rule::in(['confirmed', 'in_progress', 'completed', 'cancelled'])],
        ];
    }
}
