<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\Booking;
use App\Models\Notification;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    /**
     * List reviews for a provider.
     */
    public function index($providerId)
    {
        $reviews = Review::where('reviewee_id', $providerId)
            ->with(['reviewer:id,name,avatar_url', 'booking:id,service_category_id', 'booking.category:id,name'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json($reviews);
    }

    /**
     * Store a review for a completed booking.
     */
    public function store(Request $request, Booking $booking)
    {
        $user = $request->user();

        // Only the customer can review
        if ($booking->customer_id !== $user->id) {
            return response()->json(['message' => 'Only the customer can leave a review.'], 403);
        }

        // Booking must be completed
        if ($booking->status !== 'completed') {
            return response()->json(['message' => 'You can only review completed bookings.'], 422);
        }

        // Check if already reviewed
        $existing = Review::where('booking_id', $booking->id)
            ->where('reviewer_id', $user->id)
            ->first();

        if ($existing) {
            return response()->json(['message' => 'You have already reviewed this booking.'], 409);
        }

        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $review = Review::create([
            'booking_id' => $booking->id,
            'reviewer_id' => $user->id,
            'reviewee_id' => $booking->provider_id,
            'rating' => $validated['rating'],
            'comment' => $validated['comment'] ?? null,
        ]);

        $review->load('reviewer:id,name,avatar_url');

        // Notify the provider about the new review
        Notification::notify(
            $booking->provider_id,
            'new_review',
            'New Review Received',
            "{$user->name} left a {$validated['rating']}-star review.",
            ['booking_id' => $booking->id, 'rating' => $validated['rating']]
        );

        return response()->json($review, 201);
    }
}
