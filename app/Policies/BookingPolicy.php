<?php

namespace App\Policies;

use App\Models\Booking;
use App\Models\User;

class BookingPolicy
{
    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Booking $booking): bool
    {
        // Allow if user is the customer or the provider
        return $user->id === $booking->customer_id ||
               $user->id === $booking->provider_id ||
               $user->hasRole('admin'); // Fallback for admin if exists
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Booking $booking): bool
    {
        // Allow provider to update status
        if ($user->id === $booking->provider_id) {
            return true;
        }

        // Allow customer to cancel (update status to cancelled)
        if ($user->id === $booking->customer_id) {
            return true; 
        }

        return false;
    }

    /**
     * Determine whether the user can access the video call for this booking.
     */
    public function accessVideo(User $user, Booking $booking): bool
    {
        // Must be a participant
        if ($user->id !== $booking->customer_id && $user->id !== $booking->provider_id) {
            return false;
        }

        // Provider must be a "Consultant" to do video calls? 
        // Or if they are involved in a booking that implies video...
        // For now, let's enforce that if the user is a provider, they must have the permission
        if ($user->id === $booking->provider_id && !$user->can('access video calls')) {
             return false;
        }

        return true;
    }
}
