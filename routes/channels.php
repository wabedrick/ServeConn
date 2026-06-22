<?php

use Illuminate\Support\Facades\Broadcast;
use App\Models\Booking;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('chat.{bookingId}', function ($user, $bookingId) {
    $booking = Booking::find($bookingId);
    if (!$booking) return false;

    return $user->id === $booking->customer_id || $user->id === $booking->provider_id;
});
