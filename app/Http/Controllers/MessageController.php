<?php

namespace App\Http\Controllers;

use App\Events\MessageSent;
use App\Models\Booking;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MessageController extends Controller
{
    /**
     * Get messages for a specific booking.
     */
    public function index(Request $request, Booking $booking)
    {
        $user = $request->user();

        // Authorization: only customer or provider of this booking
        if ($user->id !== $booking->customer_id && $user->id !== $booking->provider_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return $booking->messages()->with('sender:id,name,avatar_url')->orderBy('created_at', 'asc')->get();
    }

    /**
     * Send a new message.
     */
    public function store(Request $request, Booking $booking)
    {
        $user = $request->user();

        // Authorization: only customer or provider of this booking
        if ($user->id !== $booking->customer_id && $user->id !== $booking->provider_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            $validated = $request->validate([
                'content' => 'required|string|max:1000',
            ]);

            $receiverId = $booking->customer_id === $user->id 
                ? $booking->provider_id 
                : $booking->customer_id;

            $message = $booking->messages()->create([
                'sender_id' => $user->id,
                'receiver_id' => $receiverId,
                'content' => $validated['content'],
            ]);

            // Broadcast the event
            broadcast(new MessageSent($message))->toOthers();

            return response()->json($message->load('sender:id,name,avatar_url'), 201);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Message send failed: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}
