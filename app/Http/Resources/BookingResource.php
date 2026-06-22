<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'customer_id' => $this->customer_id,
            'provider_id' => $this->provider_id,
            'status' => $this->status,
            'booking_mode' => $this->booking_mode,
            'scheduled_at' => $this->scheduled_at->toIso8601String(),
            'notes' => $this->notes,
            'payment_status' => $this->payment_status,
            'payment_intent_id' => $this->payment_intent_id,
            'service_category' => [
                'id' => $this->category->id,
                'name' => $this->category->name,
            ],
            'category' => [
                'id' => $this->category->id,
                'name' => $this->category->name,
            ],
            'customer' => [
                'id' => $this->customer->id,
                'name' => $this->customer->name,
                'avatar_url' => $this->customer->avatar_url,
                'email' => $this->customer->email,
                'phone' => $this->customer->phone,
            ],
            'provider' => [
                'id' => $this->provider->id,
                'name' => $this->provider->name,
                'avatar_url' => $this->provider->avatar_url,
                'email' => $this->provider->email,
                'phone' => $this->provider->phone,
            ],
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
