<?php

namespace App\Policies;

use App\Models\Message;
use App\Models\User;
use App\Models\Booking;

class MessagePolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user, Booking $booking): bool
    {
        return $user->id === $booking->customer_id || $user->id === $booking->provider_id;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user, Booking $booking): bool
    {
        return $user->id === $booking->customer_id || $user->id === $booking->provider_id;
    }
}
