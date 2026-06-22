<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBookingRequest;
use App\Http\Requests\UpdateBookingStatusRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BookingController extends Controller
{
    protected $flutterwaveService;

    public function __construct(\App\Services\FlutterwaveService $flutterwaveService)
    {
        $this->flutterwaveService = $flutterwaveService;
    }

    /**
     * List bookings for the authenticated user.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        
        $query = Booking::query()->with(['customer', 'provider', 'category']);

        if ($user->role === 'customer') {
            $query->where('customer_id', $user->id);
        } elseif ($user->role === 'provider') {
            $query->where('provider_id', $user->id);
        }

        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        // Sort by most recent
        $bookings = $query->orderBy('created_at', 'desc')->paginate(20);

        return BookingResource::collection($bookings);
    }

    /**
     * Create a new booking.
     */
    public function store(StoreBookingRequest $request)
    {
        $validated = $request->validated();
        $user = $request->user();

        // Optional: Handle location coordinates if provided
        $locationCoordinates = null;
        if (isset($validated['lat']) && isset($validated['lng'])) {
            // Raw text for point
            $locationCoordinates = DB::raw("ST_GeomFromText('POINT({$validated['lng']} {$validated['lat']})', 4326)");
        }

        // Validate Provider Availability
        $providerId = $validated['provider_id'];
        $scheduledAt = \Carbon\Carbon::parse($validated['scheduled_at']);
        $dayOfWeek = $scheduledAt->dayOfWeek; // 0 (Sunday) - 6 (Saturday)
        $time = $scheduledAt->format('H:i:s');
        $endTime = $scheduledAt->copy()->addHour()->format('H:i:s'); // Assuming 1 hour slots

        $isAvailable = \App\Models\ProviderAvailability::where('provider_id', $providerId)
            ->where('day_of_week', $dayOfWeek)
            ->where('start_time', '<=', $time)
            ->where('end_time', '>=', $endTime)
            ->exists();

        if (!$isAvailable) {
             // Optional: Allow booking if no specific availability is set?
             // For now, strict: must be available. 
             // BUT if table is empty, maybe allow? 
             // Let's enforce check only if availability exists, or enforces strictness depending on reqs.
             // Professional services usually require strict slot definition.
             // Checking if provider has ANY availability set.
             $hasAnyAvailability = \App\Models\ProviderAvailability::where('provider_id', $providerId)->exists();
             
             if ($hasAnyAvailability && !$isAvailable) {
                 return response()->json(['message' => 'Provider is not available at this time.'], 422);
             }
        }

        // Check for double booking using robust overlap logic
        $overlapEndTime = $scheduledAt->copy()->addHour(); // Full Carbon object

        $exists = Booking::where('provider_id', $providerId)
            ->where('status', '!=', 'cancelled')
            ->where('status', '!=', 'rejected') 
            ->where(function ($query) use ($scheduledAt, $overlapEndTime) {
                $driver = DB::getDriverName();
                $dateAddSql = $driver === 'sqlite' 
                    ? "datetime(scheduled_at, '+1 hour')" 
                    : "DATE_ADD(scheduled_at, INTERVAL 1 HOUR)";

                $query->where('scheduled_at', '<', $overlapEndTime)
                      ->whereRaw("$dateAddSql > ?", [$scheduledAt]);
            })
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'This slot is already booked.'], 409);
        }



        // Handle Flutterwave Payment Verification
        $paymentStatus = 'pending';
        $paymentTxRef = null;

        if ($request->has('tx_ref')) {
            try {
                if ($request->has('transaction_id')) {
                     $verification = $this->flutterwaveService->verifyTransaction($request->input('transaction_id'));
                     
                     if (($verification['status'] ?? '') === 'success' && 
                         ($verification['data']['status'] ?? '') === 'successful' &&
                         ($verification['data']['amount'] ?? 0) >= 1000) { 
                         
                         $paymentStatus = 'paid';
                         $paymentTxRef = $verification['data']['tx_ref'];
                     } else {
                         return response()->json(['message' => 'Payment verification failed.'], 422);
                     }
                }
            } catch (\Exception $e) {
                return response()->json(['message' => 'Payment verification error: ' . $e->getMessage()], 422);
            }
        }

        $booking = Booking::create([
            'customer_id' => $user->id,
            'provider_id' => $validated['provider_id'],
            'service_category_id' => $validated['service_category_id'],
            'scheduled_at' => $validated['scheduled_at'],
            'booking_mode' => $validated['booking_mode'],
            'notes' => $validated['notes'] ?? null,
            'status' => 'pending',
            'payment_status' => $paymentStatus,
            'payment_intent_id' => $paymentTxRef, // Storing tx_ref
        ]);

        // If we need to set coordinates, we might need a separate update or custom create
        if ($locationCoordinates) {
            $booking->update(['location_coordinates' => $locationCoordinates]);
        }

        $booking->load(['customer', 'provider', 'category']);

        // Notify the provider about the new booking
        Notification::notify(
            $booking->provider_id,
            'booking_created',
            'New Booking Request',
            "{$user->name} has requested a booking for {$booking->category->name}.",
            ['booking_id' => $booking->id]
        );

        return new BookingResource($booking);
    }

    /**
     * Complete a booking and capture payment.
     */
    public function complete(Request $request, Booking $booking)
    {
        $this->authorize('update', $booking); // Ensure provider logic

        if ($booking->status === 'completed') {
            return response()->json(['message' => 'Booking already completed.'], 422);
        }



        $booking->status = 'completed';
        $booking->save();

        // Notify customer that the booking is completed
        Notification::notify(
            $booking->customer_id,
            'booking_completed',
            'Booking Completed',
            'Your booking has been marked as completed. Please leave a review!',
            ['booking_id' => $booking->id]
        );

        return new BookingResource($booking);
    }

    /**
     * Show a specific booking.
     */
    public function show(Booking $booking)
    {
        $this->authorize('view', $booking); // Ensure user is participant
        
        return new BookingResource($booking->load(['customer', 'provider', 'category']));
    }

    /**
     * Update booking status (e.g. Accept/Reject).
     */
    public function updateStatus(UpdateBookingStatusRequest $request, Booking $booking)
    {
        // Authorization handled in FormRequest
        
        $validated = $request->validated();
        $oldStatus = $booking->status;
        
        $booking->update([
            'status' => $validated['status']
        ]);

        // Notify the other party about the status change
        $newStatus = $validated['status'];
        $actor = $request->user();
        $recipientId = ($actor->id === $booking->provider_id)
            ? $booking->customer_id
            : $booking->provider_id;

        $statusLabels = [
            'confirmed' => ['Booking Confirmed', "{$actor->name} has accepted your booking."],
            'rejected'  => ['Booking Declined', "{$actor->name} has declined your booking."],
            'cancelled' => ['Booking Cancelled', "{$actor->name} has cancelled the booking."],
        ];

        if (isset($statusLabels[$newStatus])) {
            Notification::notify(
                $recipientId,
                'booking_' . $newStatus,
                $statusLabels[$newStatus][0],
                $statusLabels[$newStatus][1],
                ['booking_id' => $booking->id]
            );
        }

        return new BookingResource($booking);
    }
    /**
     * Verify payment for a booking.
     */
    public function verifyPayment(Request $request, Booking $booking)
    {
        $this->authorize('update', $booking); // User must be part of the booking

        $validated = $request->validate([
            'transaction_id' => 'required|string',
        ]);

        try {
            $verification = $this->flutterwaveService->verifyTransaction($validated['transaction_id']);

            if (($verification['status'] ?? '') === 'success' &&
                ($verification['data']['status'] ?? '') === 'successful') {

                // Optional: Verify amount
                // $expectedAmount = ...;
                // if ($verification['data']['amount'] < $expectedAmount) { ... }

                $booking->update([
                    'payment_status' => 'paid',
                    'payment_intent_id' => $verification['data']['tx_ref'], // Storing tx_ref
                ]);

                // Notify provider
                 Notification::notify(
                    $booking->provider_id,
                    'booking_paid',
                    'Payment Received',
                    "Payment for booking #{$booking->id} has been received.",
                    ['booking_id' => $booking->id]
                );

                return response()->json([
                    'message' => 'Payment verified successfully.',
                    'data' => new BookingResource($booking)
                ]);
            }

            return response()->json(['message' => 'Payment verification failed.'], 422);

        } catch (\Exception $e) {
            return response()->json(['message' => 'Payment verification error: ' . $e->getMessage()], 422);
        }
    }
}
