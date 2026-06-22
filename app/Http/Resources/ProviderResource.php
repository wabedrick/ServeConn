<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProviderResource extends JsonResource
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
            'name' => $this->name,
            'avatar_url' => $this->avatar_url,
            'bio' => $this->providerProfile->bio ?? null,
            'experience_years' => $this->providerProfile->experience_years ?? 0,
            'hourly_rate' => $this->providerProfile->hourly_rate ?? null,
            'currency' => $this->providerProfile->currency ?? 'UGX',
            'location' => [
                'address' => $this->providerLocation->address ?? null,
                'distance_meters' => isset($this->distance) ? round($this->distance, 2) : null,
            ],
            'rating' => isset($this->average_rating) ? round($this->average_rating, 1) : 0,

            'categories' => $this->services->map(fn($cat) => [
                'id' => $cat->id,
                'name' => $cat->name,
                'slug' => $cat->slug,
                'type' => $cat->type,
            ]),
            'category_type' => $this->services->first()?->type ?? 'blue_collar',
        ];
    }
}
